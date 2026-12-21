<?php
// Removing the plugin removes its one setting.
if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}
delete_option( 'enrollclass_settings' );
