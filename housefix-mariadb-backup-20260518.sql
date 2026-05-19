-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 20-01-2026 a las 04:39:13
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `housefix`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `attendances`
--

CREATE TABLE `attendances` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `check_in` datetime NOT NULL,
  `check_out` datetime DEFAULT NULL,
  `status` enum('a_tiempo','retardo','falta') DEFAULT 'a_tiempo',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `attendances`
--

INSERT INTO `attendances` (`id`, `user_id`, `check_in`, `check_out`, `status`, `created_at`, `updated_at`) VALUES
(1, 1, '2026-01-14 23:33:18', '2026-01-14 23:51:25', 'retardo', '2026-01-15 05:33:18', '2026-01-15 05:51:25'),
(2, 2, '2026-01-15 00:01:31', NULL, 'a_tiempo', '2026-01-15 06:01:31', '2026-01-15 06:01:31'),
(3, 3, '2026-01-15 00:01:33', NULL, 'a_tiempo', '2026-01-15 06:01:33', '2026-01-15 06:01:33');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `cache`
--

CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `cache_locks`
--

CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `cash_cuts`
--

CREATE TABLE `cash_cuts` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `sales_amount` decimal(10,2) NOT NULL,
  `expenses_amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `expected_amount` decimal(10,2) NOT NULL,
  `counted_amount` decimal(10,2) NOT NULL,
  `difference` decimal(10,2) NOT NULL,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `clients`
--

CREATE TABLE `clients` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `clients`
--

INSERT INTO `clients` (`id`, `name`, `phone`, `email`, `address`, `created_at`, `updated_at`) VALUES
(1, 'Jose Agustin Marin Vargas', '9711405271', NULL, NULL, '2026-01-15 06:15:43', '2026-01-15 06:15:43');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `failed_jobs`
--

CREATE TABLE `failed_jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `uuid` varchar(255) NOT NULL,
  `connection` text NOT NULL,
  `queue` text NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `inventories`
--

CREATE TABLE `inventories` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(100) NOT NULL,
  `sku` varchar(50) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `quantity` int(10) UNSIGNED NOT NULL,
  `min_stock` int(10) UNSIGNED DEFAULT 5,
  `price` decimal(8,2) NOT NULL,
  `buy_price` decimal(10,2) DEFAULT 0.00,
  `is_active` tinyint(1) DEFAULT 1,
  `image_path` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `inventories`
--

INSERT INTO `inventories` (`id`, `name`, `sku`, `description`, `quantity`, `min_stock`, `price`, `buy_price`, `is_active`, `image_path`, `created_at`, `updated_at`) VALUES
(8, 'Juanq', NULL, 'qq', 10, 5, 11.00, 0.00, 1, 'images/inventory/IOBqEGWR2Z86YRCTkOY9niE8pHhSexwvxr6a4AhA.png', '2025-11-26 14:01:46', '2026-01-15 05:18:34'),
(9, 'Cable iPhone 2M Cable Lightning', NULL, 'sdf', 22, 5, 32.00, 0.00, 1, 'images/inventory/UjQf2bIcVYGhQmjQ35vk8gVUaoAQY8Pe7IeNgpuu.png', '2025-11-26 14:08:14', '2026-01-19 22:21:08'),
(12, 'iPhone 15 Pro Max', NULL, '256GB Titanium', 6, 2, 25000.00, 0.00, 1, NULL, '2026-01-15 04:45:19', '2026-01-15 07:06:25'),
(13, 'Cable iPhone 2M Cable Lightning', NULL, 'bueno}', 49, 5, 2345.00, 0.00, 1, NULL, '2026-01-15 07:05:27', '2026-01-15 07:06:25'),
(14, 'iPhone 15 Pro Max', NULL, 'Buenos', 0, 5, 1000.00, 0.00, 0, NULL, '2026-01-19 22:19:56', '2026-01-19 22:20:23');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `inventory_movements`
--

CREATE TABLE `inventory_movements` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `inventory_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `service_id` bigint(20) UNSIGNED DEFAULT NULL,
  `type` enum('entrada','salida','ajuste') NOT NULL,
  `quantity` int(11) NOT NULL,
  `reason` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `inventory_movements`
--

INSERT INTO `inventory_movements` (`id`, `inventory_id`, `user_id`, `service_id`, `type`, `quantity`, `reason`, `created_at`, `updated_at`) VALUES
(1, 12, 1, NULL, 'salida', 2, 'Venta de prueba Tinker', '2026-01-15 04:45:20', '2026-01-15 04:45:20'),
(2, 8, 1, NULL, 'salida', 1, 'Venta POS #1768432714', '2026-01-15 05:18:34', '2026-01-15 05:18:34'),
(3, 9, 1, NULL, 'salida', 11, 'Venta POS #1768432779', '2026-01-15 05:19:39', '2026-01-15 05:19:39'),
(4, 12, 1, NULL, 'salida', 1, 'Venta POS #1768432929', '2026-01-15 05:22:09', '2026-01-15 05:22:09'),
(5, 12, 1, NULL, 'salida', 4, 'Venta POS #1768433185', '2026-01-15 05:26:25', '2026-01-15 05:26:25'),
(6, 12, 1, NULL, 'entrada', 4, 'Ajuste manual desde edición', '2026-01-15 06:04:32', '2026-01-15 06:04:32'),
(7, 9, 1, NULL, 'entrada', 30, 'Ajuste manual desde edición', '2026-01-15 06:04:37', '2026-01-15 06:04:37'),
(8, 9, 1, NULL, 'salida', 1, 'Venta POS #1768437370', '2026-01-15 06:36:10', '2026-01-15 06:36:10'),
(9, 13, 1, NULL, 'entrada', 56, 'Inventario Inicial', '2026-01-15 07:05:27', '2026-01-15 07:05:27'),
(10, 13, 1, NULL, 'salida', 54, 'Ajuste manual desde edición', '2026-01-15 07:05:42', '2026-01-15 07:05:42'),
(11, 13, 1, NULL, 'salida', 2, 'Ajuste manual desde edición', '2026-01-15 07:05:51', '2026-01-15 07:05:51'),
(12, 13, 1, NULL, 'entrada', 50, 'Ajuste manual desde edición', '2026-01-15 07:06:18', '2026-01-15 07:06:18'),
(13, 13, 1, NULL, 'salida', 1, 'Venta POS #1768439185', '2026-01-15 07:06:25', '2026-01-15 07:06:25'),
(14, 12, 1, NULL, 'salida', 1, 'Venta POS #1768439185', '2026-01-15 07:06:25', '2026-01-15 07:06:25'),
(15, 14, 5, NULL, 'entrada', 100, 'Inventario Inicial', '2026-01-19 22:19:56', '2026-01-19 22:19:56'),
(16, 14, 5, NULL, 'salida', 99, 'Ajuste manual desde edición', '2026-01-19 22:20:09', '2026-01-19 22:20:09'),
(17, 14, 5, NULL, 'salida', 1, 'Ajuste manual desde edición', '2026-01-19 22:20:15', '2026-01-19 22:20:15'),
(18, 9, 5, NULL, 'salida', 7, 'Venta POS #1768839668', '2026-01-19 22:21:08', '2026-01-19 22:21:08');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `jobs`
--

CREATE TABLE `jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` tinyint(3) UNSIGNED NOT NULL,
  `reserved_at` int(10) UNSIGNED DEFAULT NULL,
  `available_at` int(10) UNSIGNED NOT NULL,
  `created_at` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `job_batches`
--

CREATE TABLE `job_batches` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `total_jobs` int(11) NOT NULL,
  `pending_jobs` int(11) NOT NULL,
  `failed_jobs` int(11) NOT NULL,
  `failed_job_ids` longtext NOT NULL,
  `options` mediumtext DEFAULT NULL,
  `cancelled_at` int(11) DEFAULT NULL,
  `created_at` int(11) NOT NULL,
  `finished_at` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '0001_01_01_000000_create_users_table', 1),
(2, '0001_01_01_000001_create_cache_table', 1),
(3, '0001_01_01_000002_create_jobs_table', 1),
(4, '2025_11_26_064140_create_inventories_table', 2),
(5, '2026_01_14_231120_add_sku_to_inventories_table', 3),
(6, '2026_01_15_004133_create_cash_cuts_table', 4),
(7, '2026_01_15_235720_add_two_factor_to_users_table', 5);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `password_reset_tokens`
--

CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `password_reset_tokens`
--

INSERT INTO `password_reset_tokens` (`email`, `token`, `created_at`) VALUES
('nts.contacto.2@gmail.com', '$2y$12$Wd1irg84exOQQhYj/VOpTerUJ2Kr.cGeXJKAFGrJ0po.j2FoXun0e', '2026-01-13 21:30:13');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `payments`
--

CREATE TABLE `payments` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `type` enum('nomina','anticipo','bono') NOT NULL,
  `notes` text DEFAULT NULL,
  `payment_date` date NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `roles`
--

CREATE TABLE `roles` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `roles`
--

INSERT INTO `roles` (`id`, `name`) VALUES
(1, 'admin'),
(2, 'empleado');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `services`
--

CREATE TABLE `services` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `client_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL COMMENT 'Técnico responsable',
  `device_type` varchar(100) NOT NULL,
  `brand_model` varchar(150) NOT NULL,
  `issue_description` text NOT NULL,
  `diagnosis` text DEFAULT NULL,
  `status` enum('recibido','revision','espera_refaccion','reparado','entregado','cancelado') DEFAULT 'recibido',
  `labor_cost` decimal(10,2) DEFAULT 0.00 COMMENT 'Mano de obra',
  `total_cost` decimal(10,2) DEFAULT 0.00,
  `received_date` datetime DEFAULT current_timestamp(),
  `delivered_date` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `services`
--

INSERT INTO `services` (`id`, `client_id`, `user_id`, `device_type`, `brand_model`, `issue_description`, `diagnosis`, `status`, `labor_cost`, `total_cost`, `received_date`, `delivered_date`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 'Celular', 'Iphone 11', 'Pantalla rota', NULL, 'entregado', 0.00, 0.00, '2026-01-15 00:15:43', '2026-01-15 00:16:44', '2026-01-15 06:15:43', '2026-01-15 06:16:44'),
(2, 1, 1, 'Celular', 'Iphone 11', 'Pantalla rota', NULL, 'recibido', 0.00, 0.00, '2026-01-15 00:21:53', NULL, '2026-01-15 06:21:53', '2026-01-15 06:21:53'),
(3, 1, 1, 'Celular', 'Iphone 11', 'Pnatlla rota', NULL, 'entregado', 0.00, 0.00, '2026-01-15 01:07:20', '2026-01-15 01:07:35', '2026-01-15 07:07:20', '2026-01-15 07:07:35');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `service_inventory`
--

CREATE TABLE `service_inventory` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `service_id` bigint(20) UNSIGNED NOT NULL,
  `inventory_id` bigint(20) UNSIGNED NOT NULL,
  `quantity` int(10) UNSIGNED NOT NULL DEFAULT 1,
  `price_at_moment` decimal(10,2) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `sessions`
--

CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `sessions`
--

INSERT INTO `sessions` (`id`, `user_id`, `ip_address`, `user_agent`, `payload`, `last_activity`) VALUES
('oblIezRTwBiPo9bfdWmAjuqtN6O2GvWQ8SIzoLsI', 6, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36', 'YTo0OntzOjY6Il90b2tlbiI7czo0MDoiY3JDbjVBUENJVWs0OW5LaU5KRlVRakl2V3p3Wmh4bkxicmF5QTRNWiI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MzE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMC9pbnZlbnRvcnkiO3M6NToicm91dGUiO3M6MTU6ImludmVudG9yeS5pbmRleCI7fXM6NTA6ImxvZ2luX3dlYl81OWJhMzZhZGRjMmIyZjk0MDE1ODBmMDE0YzdmNThlYTRlMzA5ODlkIjtpOjY7fQ==', 1768839919);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `role_id` bigint(20) UNSIGNED NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `hourly_rate` decimal(10,2) DEFAULT 0.00,
  `is_active` tinyint(1) DEFAULT 1,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `two_factor_code` varchar(255) DEFAULT NULL,
  `two_factor_expires_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `role_id`, `phone`, `hourly_rate`, `is_active`, `email_verified_at`, `password`, `remember_token`, `created_at`, `updated_at`, `two_factor_code`, `two_factor_expires_at`) VALUES
(5, 'Tani', 'housefixf@gmail.com', 1, NULL, 0.00, 1, NULL, '$2y$12$rCD3BDAT5cHP156r3Rfjk.e8LpZaW5GVu8guFyaaUFKfAXDz1MX3.', NULL, '2026-01-19 22:17:07', '2026-01-19 22:17:51', NULL, NULL),
(6, 'Pedro', 'jose221@gmail.com', 2, NULL, 0.00, 1, NULL, '$2y$12$N0xDQWNsg0mATdi9zrH26eMFTbVINB2NcE4GvL6jnS2Y76z7S5sWe', NULL, '2026-01-19 22:22:24', '2026-01-19 22:22:24', NULL, NULL);

-- --------------------------------------------------------

--
-- Estructura Stand-in para la vista `v_employee_hours`
-- (Véase abajo para la vista actual)
--
CREATE TABLE `v_employee_hours` (
`id` bigint(20) unsigned
,`name` varchar(255)
,`total_hours` decimal(46,4)
);

-- --------------------------------------------------------

--
-- Estructura Stand-in para la vista `v_inventory_alerts`
-- (Véase abajo para la vista actual)
--
CREATE TABLE `v_inventory_alerts` (
`id` bigint(20) unsigned
,`name` varchar(100)
,`quantity` int(10) unsigned
,`min_stock` int(10) unsigned
,`needs_restock` int(1)
);

-- --------------------------------------------------------

--
-- Estructura para la vista `v_employee_hours`
--
DROP TABLE IF EXISTS `v_employee_hours`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_employee_hours`  AS SELECT `u`.`id` AS `id`, `u`.`name` AS `name`, sum(timestampdiff(MINUTE,`a`.`check_in`,`a`.`check_out`) / 60) AS `total_hours` FROM (`users` `u` join `attendances` `a` on(`a`.`user_id` = `u`.`id`)) WHERE `a`.`check_out` is not null GROUP BY `u`.`id` ;

-- --------------------------------------------------------

--
-- Estructura para la vista `v_inventory_alerts`
--
DROP TABLE IF EXISTS `v_inventory_alerts`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_inventory_alerts`  AS SELECT `inventories`.`id` AS `id`, `inventories`.`name` AS `name`, `inventories`.`quantity` AS `quantity`, `inventories`.`min_stock` AS `min_stock`, `inventories`.`quantity`<= `inventories`.`min_stock` AS `needs_restock` FROM `inventories` WHERE `inventories`.`is_active` = 1 ;

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `attendances`
--
ALTER TABLE `attendances`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indices de la tabla `cache`
--
ALTER TABLE `cache`
  ADD PRIMARY KEY (`key`);

--
-- Indices de la tabla `cache_locks`
--
ALTER TABLE `cache_locks`
  ADD PRIMARY KEY (`key`);

--
-- Indices de la tabla `cash_cuts`
--
ALTER TABLE `cash_cuts`
  ADD PRIMARY KEY (`id`),
  ADD KEY `cash_cuts_user_id_foreign` (`user_id`);

--
-- Indices de la tabla `clients`
--
ALTER TABLE `clients`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `failed_jobs`
--
ALTER TABLE `failed_jobs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`);

--
-- Indices de la tabla `inventories`
--
ALTER TABLE `inventories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `inventories_sku_unique` (`sku`);

--
-- Indices de la tabla `inventory_movements`
--
ALTER TABLE `inventory_movements`
  ADD PRIMARY KEY (`id`),
  ADD KEY `inventory_id` (`inventory_id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `service_id` (`service_id`);

--
-- Indices de la tabla `jobs`
--
ALTER TABLE `jobs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `jobs_queue_index` (`queue`);

--
-- Indices de la tabla `job_batches`
--
ALTER TABLE `job_batches`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD PRIMARY KEY (`email`);

--
-- Indices de la tabla `payments`
--
ALTER TABLE `payments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indices de la tabla `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Indices de la tabla `services`
--
ALTER TABLE `services`
  ADD PRIMARY KEY (`id`),
  ADD KEY `client_id` (`client_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indices de la tabla `service_inventory`
--
ALTER TABLE `service_inventory`
  ADD PRIMARY KEY (`id`),
  ADD KEY `service_id` (`service_id`),
  ADD KEY `inventory_id` (`inventory_id`);

--
-- Indices de la tabla `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sessions_user_id_index` (`user_id`),
  ADD KEY `sessions_last_activity_index` (`last_activity`);

--
-- Indices de la tabla `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`),
  ADD KEY `fk_users_roles` (`role_id`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `attendances`
--
ALTER TABLE `attendances`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `cash_cuts`
--
ALTER TABLE `cash_cuts`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `clients`
--
ALTER TABLE `clients`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `failed_jobs`
--
ALTER TABLE `failed_jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `inventories`
--
ALTER TABLE `inventories`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT de la tabla `inventory_movements`
--
ALTER TABLE `inventory_movements`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

--
-- AUTO_INCREMENT de la tabla `jobs`
--
ALTER TABLE `jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT de la tabla `payments`
--
ALTER TABLE `payments`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `roles`
--
ALTER TABLE `roles`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `services`
--
ALTER TABLE `services`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `service_inventory`
--
ALTER TABLE `service_inventory`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `attendances`
--
ALTER TABLE `attendances`
  ADD CONSTRAINT `attendances_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `cash_cuts`
--
ALTER TABLE `cash_cuts`
  ADD CONSTRAINT `cash_cuts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Filtros para la tabla `inventory_movements`
--
ALTER TABLE `inventory_movements`
  ADD CONSTRAINT `inventory_movements_ibfk_1` FOREIGN KEY (`inventory_id`) REFERENCES `inventories` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `inventory_movements_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `inventory_movements_ibfk_3` FOREIGN KEY (`service_id`) REFERENCES `services` (`id`);

--
-- Filtros para la tabla `payments`
--
ALTER TABLE `payments`
  ADD CONSTRAINT `payments_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `services`
--
ALTER TABLE `services`
  ADD CONSTRAINT `services_ibfk_1` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `services_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Filtros para la tabla `service_inventory`
--
ALTER TABLE `service_inventory`
  ADD CONSTRAINT `service_inventory_ibfk_1` FOREIGN KEY (`service_id`) REFERENCES `services` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `service_inventory_ibfk_2` FOREIGN KEY (`inventory_id`) REFERENCES `inventories` (`id`);

--
-- Filtros para la tabla `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `fk_users_roles` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
