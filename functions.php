<?php
/**
 * Equinavia Landing — theme bootstrap
 */
if ( ! defined( 'ABSPATH' ) ) exit;

/* -------------------------------------------------------
 * Helpers
 * ----------------------------------------------------- */
function eqn_ver( $rel_path ) {
  // Use stylesheet dir so this works in child themes too
  $file = get_stylesheet_directory() . $rel_path;
  return file_exists( $file ) ? filemtime( $file ) : null;
}

/* -------------------------------------------------------
 * Theme setup
 * ----------------------------------------------------- */
function equinavia_theme_setup() {
  add_theme_support( 'title-tag' );
  add_theme_support( 'custom-logo', [
    'height'      => 60,
    'width'       => 200,
    'flex-height' => true,
    'flex-width'  => true,
  ] );
  add_theme_support( 'woocommerce' );

  register_nav_menus( [
    'primary' => __( 'Primary Menu', 'equinavia' ),
    'utility' => __( 'Utility Menu',  'equinavia' ), // Find a Dealer | Help
  ] );
}
add_action( 'after_setup_theme', 'equinavia_theme_setup' );

/* -------------------------------------------------------
 * Enqueue styles & scripts
 * ----------------------------------------------------- */
function equinavia_enqueue_assets() {
  // Fonts
  wp_enqueue_style(
    'eqn-google-fonts',
    'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Poppins:wght@300;400;500;600;700&display=swap',
    [],
    null
  );
  wp_enqueue_style(
    'eqn-material-symbols',
    'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200',
    [],
    null
  );

  // Base theme stylesheet
  wp_enqueue_style(
    'eqn-style',
    get_stylesheet_uri(),
    [],
    eqn_ver( '/style.css' )
  );

  // Compiled CSS from your SCSS
  if ( $ver = eqn_ver( '/assets/css/main.css' ) ) {
    wp_enqueue_style(
      'eqn-main',
      get_stylesheet_directory_uri() . '/assets/css/main.css',
      [ 'eqn-style' ],
      $ver
    );
  }

  // Optional extra overrides
  if ( $ver = eqn_ver( '/assets/css/custom.css' ) ) {
    wp_enqueue_style(
      'eqn-custom',
      get_stylesheet_directory_uri() . '/assets/css/custom.css',
      [ 'eqn-main' ],
      $ver
    );
  }

  // JS: Swiper (only if you use it)
  wp_enqueue_style( 'swiper', 'https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css', [], '11.0.5' );
  wp_enqueue_script( 'swiper', 'https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js', [], '11.0.5', true );

  if ( $ver = eqn_ver( '/assets/js/custom-swiper-init.js' ) ) {
    wp_enqueue_script(
      'eqn-swiper-init',
      get_stylesheet_directory_uri() . '/assets/js/custom-swiper-init.js',
      [ 'swiper' ],
      $ver,
      true
    );
  }

  // FAQ accordion (optional)
  if ( $ver = eqn_ver( '/assets/js/faq-accordion.js' ) ) {
    wp_enqueue_script(
      'eqn-faq',
      get_stylesheet_directory_uri() . '/assets/js/faq-accordion.js',
      [],
      $ver,
      true
    );
  }

  // Fix admin bar overlap (optional)
  if ( $ver = eqn_ver( '/assets/js/fix-admin-bar.js' ) ) {
    wp_enqueue_script(
      'eqn-fix-admin-bar',
      get_stylesheet_directory_uri() . '/assets/js/fix-admin-bar.js',
      [],
      $ver,
      true
    );
  }

  // Site main JS (mobile menu, search overlay, cart badge sync)
  // If you used the main.js I gave you:
  $main_js_rel = '/assets/js/main.js';
  if ( $ver = eqn_ver( $main_js_rel ) ) {
    wp_enqueue_script(
      'eqn-main-js',
      get_stylesheet_directory_uri() . $main_js_rel,
      [ 'jquery' ], // keep jquery for Woo fragment events
      $ver,
      true
    );
  } elseif ( $ver = eqn_ver( '/assets/js/custom.js' ) ) {
    // fallback if your file is named custom.js
    wp_enqueue_script(
      'eqn-main-js',
      get_stylesheet_directory_uri() . '/assets/js/custom.js',
      [ 'jquery' ],
      $ver,
      true
    );
  }
}
add_action( 'wp_enqueue_scripts', 'equinavia_enqueue_assets' );

/* -------------------------------------------------------
 * WooCommerce: live cart count badge in header
 * (matches <span class="cart-count">…</span> in header.php)
 * ----------------------------------------------------- */
add_filter( 'woocommerce_add_to_cart_fragments', function( $fragments ) {
  if ( ! function_exists( 'WC' ) || ! WC()->cart ) return $fragments;

  ob_start();
  ?>
  <span class="cart-count"><?php echo (int) WC()->cart->get_cart_contents_count(); ?></span>
  <?php
  $fragments['span.cart-count'] = ob_get_clean();
  return $fragments;
} );