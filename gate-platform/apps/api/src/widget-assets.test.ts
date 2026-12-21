import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { brotliDecompressSync, crc32, gunzipSync, inflateRawSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { Core, FakePaymentsAdapter, createInMemoryRepos } from "@gate/core";
import { InMemoryLedgerStore, Ledger } from "@gate/ledger";
import { buildApp } from "./app.js";
import { zip } from "./zip.js";

/** Reads an archive back the way an unzip tool does: from the directory at its end. */
function unzip(archive: Buffer): Map<string, Buffer> {
  const end = archive.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  const count = archive.readUInt16LE(end + 10);
  let at = archive.readUInt32LE(end + 16);
  const files = new Map<string, Buffer>();
  for (let i = 0; i < count; i++) {
    expect(archive.readUInt32LE(at)).toBe(0x02014b50);
    const packedSize = archive.readUInt32LE(at + 20);
    const size = archive.readUInt32LE(at + 24);
    const nameLength = archive.readUInt16LE(at + 28);
    const local = archive.readUInt32LE(at + 42);
    const name = archive.subarray(at + 46, at + 46 + nameLength).toString("utf8");
    expect(archive.readUInt32LE(local)).toBe(0x04034b50);
    const dataAt = local + 30 + archive.readUInt16LE(local + 26) + archive.readUInt16LE(local + 28);
    const data = inflateRawSync(archive.subarray(dataAt, dataAt + packedSize));
    expect(data.length).toBe(size);
    expect(crc32(data)).toBe(archive.readUInt32LE(at + 16));
    files.set(name, data);
    at += 46 + nameLength + archive.readUInt16LE(at + 30) + archive.readUInt16LE(at + 32);
  }
  return files;
}

const app = (extra: Partial<Parameters<typeof buildApp>[0]> = {}) =>
  buildApp({ core: new Core({ repos: createInMemoryRepos(), ledger: new Ledger({ store: new InMemoryLedgerStore() }), payments: new FakePaymentsAdapter() }), adminKey: "admin", env: "test", publicUrl: "https://api.test", ...extra });

describe("zip", () => {
  it("writes an archive that reads back byte for byte", () => {
    const files = [
      { name: "enrollclass/enrollclass.php", data: Buffer.from("<?php\n// Plugin Name: EnrollClass\n".repeat(200)) },
      { name: "enrollclass/readme.txt", data: Buffer.from("Calendrier des formations · ¡Inscríbete!") },
      { name: "enrollclass/empty.txt", data: Buffer.alloc(0) },
    ];
    const archive = zip(files);
    const back = unzip(archive);
    expect([...back.keys()]).toEqual(files.map((f) => f.name));
    for (const f of files) expect(back.get(f.name)!.equals(f.data)).toBe(true);
    // The same files always give the same archive.
    expect(zip(files).equals(archive)).toBe(true);
  });
});

describe("what the API serves for other websites", () => {
  it("hands out the WordPress plugin as a zip with the plugin folder inside", async () => {
    const res = await (await app()).inject("/widget/v1/enrollclass-wordpress.zip");
    expect(res.statusCode).toBe(200);
    expect(res.headers["content-type"]).toBe("application/zip");
    expect(res.headers["content-disposition"]).toBe('attachment; filename="enrollclass.zip"');
    const files = unzip(res.rawPayload);
    const source = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../widget/wordpress/enrollclass");
    expect([...files.keys()].sort()).toEqual(readdirSync(source).sort().map((n) => `enrollclass/${n}`));
    const main = files.get("enrollclass/enrollclass.php")!.toString("utf8");
    expect(main).toBe(readFileSync(path.join(source, "enrollclass.php"), "utf8"));
    // WordPress reads the plugin's name and version from this header.
    expect(main).toMatch(/^<\?php\n\/\*\*\n \* Plugin Name:\s+EnrollClass\n/);
    expect(main).toMatch(/\* Version:\s+1\.0\.0\n/);
    expect(files.get("enrollclass/readme.txt")!.toString("utf8")).toContain("Stable tag: 1.0.0");
  });

  it("says so when the plugin is not part of the build", async () => {
    const res = await (await app({ wordpressPluginPath: path.join(tmpdir(), "no-such-plugin-folder") })).inject("/widget/v1/enrollclass-wordpress.zip");
    expect(res.statusCode).toBe(404);
  });

  it("sends the widget scripts compressed to browsers that take it", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "gate-widget-"));
    const script = `(()=>{${'console.log("EnrollClass widget");'.repeat(400)}})();`;
    writeFileSync(path.join(dir, "gate-widget.js"), script);
    writeFileSync(path.join(dir, "gate-schedule.js"), script);
    const a = await app({ widgetBundlePath: path.join(dir, "gate-widget.js") });

    const plain = await a.inject("/widget/v1/gate-schedule.js");
    expect(plain.statusCode).toBe(200);
    expect(plain.headers["content-encoding"]).toBeUndefined();
    expect(plain.headers.vary).toContain("Accept-Encoding");
    expect(plain.body).toBe(script);

    const br = await a.inject({ url: "/widget/v1/gate-schedule.js", headers: { "accept-encoding": "gzip, deflate, br, zstd" } });
    expect(br.headers["content-encoding"]).toBe("br");
    expect(br.headers["content-type"]).toBe("application/javascript; charset=utf-8");
    expect(br.rawPayload.length).toBeLessThan(script.length / 10);
    expect(brotliDecompressSync(br.rawPayload).toString("utf8")).toBe(script);

    const gz = await a.inject({ url: "/widget/v1/gate-widget.js", headers: { "accept-encoding": "gzip;q=1.0, identity;q=0.5" } });
    expect(gz.headers["content-encoding"]).toBe("gzip");
    expect(gunzipSync(gz.rawPayload).toString("utf8")).toBe(script);

    // A browser that has the current script is told so, whatever the encoding.
    const again = await a.inject({ url: "/widget/v1/gate-widget.js", headers: { "accept-encoding": "br", "if-none-match": String(gz.headers.etag) } });
    expect(again.statusCode).toBe(304);
  });
});
