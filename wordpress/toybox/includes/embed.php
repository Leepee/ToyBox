<?php
/**
 * The bare toy page used by embed codes: /?toybox_embed=<toy id>
 *
 * Just the toy (or video with toys), with nothing from the theme around it, fitted to
 * whatever frame it's shown in. Paste the embed code from the Toy edit screen into
 * another site (for example a Moodle page or label) to show the toy there.
 *
 * @package ToyBox
 */

defined( 'ABSPATH' ) || exit;

/**
 * The address of a toy's embed page.
 *
 * @param int $post_id The Toy.
 * @return string
 */
function toybox_embed_url( $post_id ) {
	return add_query_arg( 'toybox_embed', (int) $post_id, home_url( '/' ) );
}

/**
 * Answers /?toybox_embed=… requests.
 */
function toybox_serve_embed() {
	if ( ! isset( $_GET['toybox_embed'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- a read-only, public page.
		return;
	}
	$post_id = absint( $_GET['toybox_embed'] ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$html    = toybox_render( $post_id, true ); // Empty for drafts (unless you can edit toys) and missing toys.
	if ( '' === $html ) {
		status_header( 404 );
		nocache_headers();
		header( 'Content-Type: text/plain; charset=utf-8' );
		echo esc_html__( 'This toy isn\'t available.', 'toybox' );
		exit;
	}
	status_header( 200 );
	header( 'Content-Type: text/html; charset=utf-8' );
	// This page is meant to be shown inside other sites' pages.
	header_remove( 'X-Frame-Options' );
	header( 'Referrer-Policy: strict-origin-when-cross-origin' );
	header( 'X-Content-Type-Options: nosniff' );
	?>
<!doctype html>
<html lang="<?php echo esc_attr( get_bloginfo( 'language' ) ); ?>">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title><?php echo esc_html( get_the_title( $post_id ) ); ?></title>
<link rel="stylesheet" href="<?php echo esc_url( TOYBOX_URL . 'assets/toybox.css?ver=' . TOYBOX_VERSION ); ?>"><?php // phpcs:ignore WordPress.WP.EnqueuedResources.NonEnqueuedStylesheet -- a bare page with no theme. ?>
</head>
<body class="toybox-embedpage">
	<?php echo $html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built and escaped by toybox_render(). ?>
<script src="<?php echo esc_url( TOYBOX_URL . 'assets/view.js?ver=' . TOYBOX_VERSION ); ?>"></script><?php // phpcs:ignore WordPress.WP.EnqueuedResources.NonEnqueuedScript -- a bare page with no theme. ?>
</body>
</html>
	<?php
	exit;
}
add_action( 'template_redirect', 'toybox_serve_embed', 1 );
