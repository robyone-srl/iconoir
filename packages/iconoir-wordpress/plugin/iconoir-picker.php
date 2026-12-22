<?php
/**
 * Plugin Name: Iconoir Picker
 * Description: Selettore di icone Iconoir per i campi di testo del backend. Nel sito carica solo il CSS delle icone usate nella pagina.
 * Version: 0.0.0
 * Requires at least: 6.0
 * Requires PHP: 7.4
 * Author: Robyone
 * License: MIT
 */

defined( 'ABSPATH' ) || exit;

function iconoir_picker_enqueue( $handle, $file ) {
	$url     = plugins_url( $file, __FILE__ );
	$version = filemtime( __DIR__ . '/' . $file );

	if ( '.js' === substr( $file, -3 ) ) {
		wp_enqueue_script( $handle, $url, array(), $version, true );
	} else {
		wp_enqueue_style( $handle, $url, array(), $version );
	}
}

/* Backend: selettore */

add_action( 'admin_enqueue_scripts', function () {
	iconoir_picker_enqueue( 'iconoir-picker', 'picker.js' );
	iconoir_picker_enqueue( 'iconoir-picker', 'picker.css' );
} );

/* Backend: opzione in Impostazioni > Generali */

add_action( 'admin_init', function () {
	register_setting( 'general', 'iconoir_picker_full_css', array(
		'type'              => 'boolean',
		'sanitize_callback' => 'rest_sanitize_boolean',
		'default'           => false,
	) );

	add_settings_field( 'iconoir_picker_full_css', 'CSS di Iconoir', function () {
		?>
		<label>
			<input type="checkbox" name="iconoir_picker_full_css" value="1" <?php checked( get_option( 'iconoir_picker_full_css' ) ); ?>>
			Carica il CSS completo (circa 3 MB)
		</label>
		<p class="description">Serve solo se alcune icone vengono aggiunte alla pagina via JavaScript o AJAX. Altrimenti il sito carica solo le icone usate.</p>
		<?php
	}, 'general' );
} );

/* Sito pubblico */

add_action( 'wp_enqueue_scripts', function () {
	if ( get_option( 'iconoir_picker_full_css' ) ) {
		iconoir_picker_enqueue( 'iconoir', 'iconoir.css' );
	}
} );

add_action( 'template_redirect', function () {
	if ( ! get_option( 'iconoir_picker_full_css' ) && ! is_feed() ) {
		ob_start( 'iconoir_picker_inline_css' );
	}
}, 0 );

/** Inserisce prima di </head> le sole regole CSS delle icone presenti nella pagina. */
function iconoir_picker_inline_css( $html ) {
	$head_end = stripos( $html, '</head>' );

	if ( false === $head_end || ! preg_match_all( '/(?<![\w-])iconoir-[a-z0-9-]+/', $html, $matches ) ) {
		return $html;
	}

	$css   = file_get_contents( __DIR__ . '/iconoir.css' );
	$start = strpos( $css, '.iconoir-' );
	$base  = substr( $css, 0, $start ); // Regole comuni a tutte le icone.
	$used  = array_flip( $matches[0] );
	$rules = '';

	// Una sola lettura del CSS: il costo non dipende da quanti nomi contiene la pagina.
	foreach ( explode( '}', substr( $css, $start ) ) as $rule ) {
		if ( isset( $used[ substr( $rule, 1, strcspn( $rule, ':' ) - 1 ) ] ) ) {
			$rules .= $rule . '}';
		}
	}

	if ( '' === $rules ) {
		return $html;
	}

	return substr_replace( $html, "<style id=\"iconoir-css\">$base$rules</style>\n", $head_end, 0 );
}
