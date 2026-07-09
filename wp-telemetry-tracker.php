<?php
/**
 * Plugin Name: InsightTrack: Core User Experience & Intent Analytics
 * Description: Captures real-time micro-interactions and maps behavioral metrics to user emotion.
 * Version: 1.0.0
 * Author: Architecture Team
 */

if (!defined('ABSPATH')) {
    exit;
}

class WP_Telemetry_Tracker {
    private $microservice_url = 'http://localhost:3000';
    private $jwt_token = 'SECURE_MICROSERVICE_JWT_TOKEN';

    public function __construct() {
        add_action('wp_enqueue_scripts', [$this, 'enqueue_frontend_tracker']);
        add_action('wp_footer', [$this, 'print_frontend_root']);
        add_action('admin_menu', [$this, 'create_admin_dashboard_menu']);
        add_action('admin_enqueue_scripts', [$this, 'enqueue_admin_dashboard_assets']);
    }

    /**
     * Print the DOM root for the frontend React app.
     */
    public function print_frontend_root() {
        echo '<div id="wp-telemetry-frontend-root"></div>';
    }

    /**
     * Enqueue the frontend tracking bundle (cookie banner + telemetry).
     */
    public function enqueue_frontend_tracker() {
        wp_enqueue_script(
            'wp-telemetry-frontend',
            plugin_dir_url(__FILE__) . 'dist/frontend-tracker.js', // <-- changed from dist/assets/
            ['wp-element'],
            '1.0.0',
            true
        );

        wp_localize_script('wp-telemetry-frontend', 'WpTelemetryConfig', [
            'endpoint' => esc_url_raw($this->microservice_url . '/v1/telemetry/collect'),
            'siteId'   => get_current_blog_id(),
            'userId'   => get_current_user_id(),
        ]);
    }

    /**
     * Add the admin menu page.
     */
    public function create_admin_dashboard_menu() {
        add_menu_page(
            'UX Analytics',
            'UX Telemetry',
            'manage_options',
            'wp-telemetry-dashboard',
            [$this, 'render_admin_dashboard_root'],
            'dashicons-chart-area',
            25
        );
    }

    /**
     * Render the admin dashboard page (with React root).
     */
    public function render_admin_dashboard_root() {
        echo '<div id="wp-telemetry-admin-dashboard-root"></div>';
    }

    /**
     * Enqueue admin dashboard assets only on our menu page.
     */
    public function enqueue_admin_dashboard_assets($hook) {
        if ($hook !== 'toplevel_page_wp-telemetry-dashboard') {
            return;
        }

        wp_enqueue_script(
            'wp-telemetry-admin-js',
            plugin_dir_url(__FILE__) . 'dist/admin-dashboard.js', // <-- changed from dist/assets/
            ['wp-element'],
            '1.0.0',
            true
        );

        wp_localize_script('wp-telemetry-admin-js', 'WpTelemetryAdminConfig', [
            'endpoint' => esc_url_raw($this->microservice_url . '/v1/telemetry/metrics'),
            'token'    => $this->jwt_token,
        ]);

        // Optional: admin CSS if you have it
        wp_enqueue_style(
            'wp-telemetry-admin-css',
            plugin_dir_url(__FILE__) . 'dist/admin-style.css', // <-- changed from dist/assets/ if needed
            [],
            '1.0.0'
        );
    }
}

new WP_Telemetry_Tracker();