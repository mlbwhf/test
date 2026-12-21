// The WordPress plugin's editor script, run against a stand-in for WordPress's `wp` global: it
// must register the block the PHP side declares and build its panel without error.

import { describe, expect, it, vi } from "vitest";
import blockSrc from "../wordpress/enrollclass/block.js?raw";
import pluginSrc from "../wordpress/enrollclass/enrollclass.php?raw";

interface El { type: unknown; props: Record<string, unknown> | null; children: unknown[] }
const createElement = (type: unknown, props: Record<string, unknown> | null, ...children: unknown[]): El => ({ type, props, children });
const flat = (node: unknown): El[] => (node && typeof node === "object" && "children" in node ? [node as El, ...(node as El).children.flatMap(flat)] : []);
const text = (node: unknown): string => (typeof node === "string" ? node : node && typeof node === "object" && "children" in node ? (node as El).children.map(text).join(" ") : "");

function load(config?: { ready: boolean; settingsUrl: string }) {
  const registerBlockType = vi.fn();
  const wp = {
    element: { createElement, Fragment: "Fragment" },
    i18n: { __: (s: string) => s },
    blocks: { registerBlockType },
    blockEditor: { InspectorControls: "InspectorControls", useBlockProps: (p: object) => ({ ...p, className: "wp-block" }) },
    components: { PanelBody: "PanelBody", TextControl: "TextControl", SelectControl: "SelectControl", ToggleControl: "ToggleControl" },
  };
  // eslint-disable-next-line @typescript-eslint/no-implied-eval
  new Function("window", blockSrc)({ wp, enrollclassBlock: config });
  return registerBlockType;
}

describe("the WordPress block", () => {
  it("registers the block the plugin declares and saves nothing (the server renders it)", () => {
    const register = load({ ready: true, settingsUrl: "/wp-admin/options-general.php?page=enrollclass" });
    expect(register).toHaveBeenCalledTimes(1);
    const [name, settings] = register.mock.calls[0]!;
    expect(name).toBe("enrollclass/schedule");
    expect(pluginSrc).toContain(`register_block_type(\n\t\t'${name}',`);
    expect(settings.save()).toBeNull();
  });

  it("builds its panel and placeholder, and cleans the course address as it is typed", () => {
    const [, settings] = load({ ready: true, settingsUrl: "" }).mock.calls[0]!;
    const setAttributes = vi.fn();
    const tree = settings.edit({ attributes: { course: "", title: "", lang: "", hideSidebar: false }, setAttributes });
    const nodes = flat(tree);
    expect(nodes.filter((n) => n.type === "TextControl").map((n) => n.props!.label)).toEqual(["Course address", "Heading"]);
    expect(nodes.find((n) => n.type === "SelectControl")!.props!.options).toEqual([
      { label: "Same as in Settings → EnrollClass", value: "" }, { label: "English", value: "en" }, { label: "Français", value: "fr" }, { label: "Español", value: "es" },
    ]);
    expect(text(tree)).toContain("All your classes, as a list and calendar with registration");
    expect(text(tree)).toContain("The live schedule shows on the published page");

    (nodes.find((n) => n.type === "TextControl")!.props!.onChange as (v: string) => void)("Leading SAFe!");
    expect(setAttributes).toHaveBeenLastCalledWith({ course: "leadingsafe" });
    (nodes.find((n) => n.type === "ToggleControl")!.props!.onChange as (v: boolean) => void)(true);
    expect(setAttributes).toHaveBeenLastCalledWith({ hideSidebar: true });
    (nodes.find((n) => n.type === "SelectControl")!.props!.onChange as (v: string) => void)("fr");
    expect(setAttributes).toHaveBeenLastCalledWith({ lang: "fr" });

    const one = settings.edit({ attributes: { course: "safe-rte", title: "RTE dates", lang: "", hideSidebar: true }, setAttributes });
    expect(text(one)).toContain("RTE dates");
    expect(text(one)).toContain("Dates of the course “safe-rte”");
  });

  it("tells the editor when the organization ID is missing", () => {
    const [, settings] = load({ ready: false, settingsUrl: "" }).mock.calls[0]!;
    expect(text(settings.edit({ attributes: { course: "", title: "", lang: "", hideSidebar: false }, setAttributes: vi.fn() }))).toContain("Add your organization ID in Settings → EnrollClass");
    // Without the inline config (script loaded some other way) it still renders.
    expect(() => load(undefined).mock.calls[0]![1].edit({ attributes: {}, setAttributes: vi.fn() })).not.toThrow();
  });

  it("every attribute the block edits is declared on the PHP side, and every shortcode has its settings row", () => {
    for (const attribute of ["course", "title", "lang", "hideSidebar"]) {
      expect(blockSrc).toContain(`a.${attribute}`);
      expect(pluginSrc).toContain(`'${attribute}'`);
    }
    expect(pluginSrc).toContain("add_shortcode( 'enrollclass', 'enrollclass_schedule_shortcode' );");
    expect(pluginSrc).toContain("add_shortcode( 'enrollclass_register', 'enrollclass_register_shortcode' );");
  });
});
