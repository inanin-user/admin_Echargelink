-- MySQL schema generated from the MongoDB rewrite
USE `eshoppaymentgateway`;
-- from src/app/api/admin/route.js
CREATE TABLE IF NOT EXISTS backend_users (
  id CHAR(24) PRIMARY KEY,
  username VARCHAR(255) NOT NULL,
  password VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  first_name VARCHAR(255),
  last_name VARCHAR(255),
  level INT NOT NULL,
  restriction JSON NOT NULL,
  client VARCHAR(255) DEFAULT '',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- from src/app/api/allProducts/route.js
CREATE TABLE IF NOT EXISTS products (
  id CHAR(24) PRIMARY KEY,
  show_in_store TINYINT(1) NOT NULL,
  store_display_order INT DEFAULT NULL,
  sort_order INT DEFAULT NULL,
  images JSON DEFAULT NULL,
  title VARCHAR(255) NOT NULL,
  chinese_title VARCHAR(255) DEFAULT NULL,
  chinese_description VARCHAR(255) DEFAULT NULL,
  description TEXT DEFAULT NULL,
  additional_info JSON DEFAULT NULL,
  price DECIMAL(18,2) NOT NULL,
  on_sale TINYINT(1) DEFAULT 0,
  on_sale_price DECIMAL(18,2) DEFAULT 0,
  cost_of_good DECIMAL(18,2) DEFAULT 0,
  product_options JSON DEFAULT NULL,
  product_variants JSON DEFAULT NULL,
  manage_variants TINYINT(1) DEFAULT 0,
  variant_track_inventory TINYINT(1) DEFAULT 0,
  in_stock TINYINT(1) DEFAULT 1,
  inventory INT DEFAULT 0,
  track_inventory TINYINT(1) DEFAULT 0,
  sku VARCHAR(255) DEFAULT NULL,
  warehouse_inventory JSON DEFAULT NULL,
  purchased_quantity INT DEFAULT 0,
  client VARCHAR(255) NOT NULL,
  serial_keys JSON DEFAULT NULL,
  requires_serial_keys TINYINT(1) DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- from src/app/api/cash-sales/route.js
CREATE TABLE IF NOT EXISTS `orders` (
  `id` CHAR(24) PRIMARY KEY,
  `name` JSON NOT NULL,
  `orderNumber` INT NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `phoneNumber` VARCHAR(255) DEFAULT '',
  `products` JSON NOT NULL,
  `tax` DECIMAL(18,2) NOT NULL DEFAULT 0,
  `delivery` JSON NOT NULL DEFAULT '{}',
  `discount` JSON NOT NULL DEFAULT '{}',
  `total` DECIMAL(18,2) NOT NULL,
  `fulfillment` TINYINT(1) NOT NULL DEFAULT 0,
  `paid` TINYINT(1) NOT NULL DEFAULT 0,
  `paymentMethod` VARCHAR(255) DEFAULT NULL,
  `orderActivity` JSON NOT NULL,
  `client` VARCHAR(255) DEFAULT '',
  `appendix` VARCHAR(255) DEFAULT '',
  `void` TINYINT(1) NOT NULL DEFAULT 0,
  `voidRemark` VARCHAR(255) DEFAULT '',
  `transactionId` VARCHAR(255) DEFAULT '',
  `paypalObject` JSON,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- from src/app/api/category/route.js
CREATE TABLE IF NOT EXISTS categories (
  id CHAR(24) PRIMARY KEY,
  category_name VARCHAR(255) NOT NULL,
  products JSON DEFAULT '[]',
  category_image VARCHAR(255) DEFAULT '/pexels-melvin-buezo-1253763-2529148.jpg',
  client VARCHAR(255) DEFAULT '',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- from src/app/api/client/route.js
CREATE TABLE IF NOT EXISTS clients (
  id CHAR(24) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  useWarehouseInventory TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- from src/app/api/customers/route.js
CREATE TABLE IF NOT EXISTS customers (
  id CHAR(24) PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  name JSON NOT NULL,
  phoneNumber VARCHAR(255) DEFAULT '',
  address JSON,
  client VARCHAR(255) DEFAULT '',
  additionalContact JSON,
  customerImage VARCHAR(255),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- from src/app/api/customers/convert/supplier/route.js
CREATE TABLE IF NOT EXISTS suppliers (
  id CHAR(24) PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  client VARCHAR(255) DEFAULT '',
  name JSON NOT NULL,
  phone_number VARCHAR(255) DEFAULT '',
  address JSON DEFAULT NULL,
  additional_contact JSON DEFAULT NULL,
  supplier_image VARCHAR(255) DEFAULT '',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- from src/app/api/delivery-note/route.js
CREATE TABLE IF NOT EXISTS delivery_notes (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  customer_email VARCHAR(255) NOT NULL,
  customer_name_english VARCHAR(255) NOT NULL,
  customer_name_chinese VARCHAR(255),
  customer_phone VARCHAR(50),
  customer_address_english VARCHAR(500),
  customer_address_chinese VARCHAR(500),
  delivery_number INT NOT NULL,
  tax DECIMAL(10,2) DEFAULT 0,
  delivery_name VARCHAR(255),
  delivery_rate DECIMAL(10,2),
  discount_value DECIMAL(10,2) DEFAULT 0,
  discount_reason VARCHAR(255),
  total DECIMAL(10,2) NOT NULL,
  appendix TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- from src/app/api/delivery-note/route.js
CREATE TABLE IF NOT EXISTS product_variants (
    id CHAR(24) NOT NULL,
    product_id CHAR(24)
        CHARACTER SET utf8mb4
        COLLATE utf8mb4_general_ci
        NOT NULL,

    variant_options LONGTEXT
        CHARACTER SET utf8mb4
        COLLATE utf8mb4_bin
        DEFAULT NULL
        CHECK (JSON_VALID(variant_options)),

    price DECIMAL(18,2) DEFAULT NULL,
    in_stock TINYINT(1) DEFAULT 1,
    inventory INT(11) DEFAULT 0,
    visibility TINYINT(1) DEFAULT 1,
    cost DECIMAL(18,2) DEFAULT 0.00,
    sku VARCHAR(255) DEFAULT NULL,

    PRIMARY KEY (id),
    KEY idx_product_variants_product_id (product_id),

    CONSTRAINT fk_product_variants_product
        FOREIGN KEY (product_id)
        REFERENCES products (id)
        ON DELETE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_general_ci;


CREATE TABLE IF NOT EXISTS product_warehouse_inventory (
    product_id CHAR(24)
        CHARACTER SET utf8mb4
        COLLATE utf8mb4_general_ci
        NOT NULL,

    warehouse_code VARCHAR(255) NOT NULL,

    inventory INT(11) DEFAULT 0,

    PRIMARY KEY (product_id, warehouse_code),

    CONSTRAINT fk_product_warehouse_inventory_product
        FOREIGN KEY (product_id)
        REFERENCES products (id)
        ON DELETE CASCADE

) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_general_ci;


-- from src/app/api/delivery-note/convert/invoice/route.js
CREATE TABLE IF NOT EXISTS invoices (
  id CHAR(24) PRIMARY KEY,
  invoice_number VARCHAR(255) NOT NULL,
  client VARCHAR(255) NOT NULL,
  title VARCHAR(255) NOT NULL,
  products JSON NOT NULL,
  customer_info JSON NOT NULL,
  discount JSON NOT NULL,
  status ENUM('draft','pending','paid','void') DEFAULT 'draft',
  payment_type ENUM('balance','deposit','installment') NOT NULL,
  total DECIMAL(18,2) NOT NULL,
  due_date DATETIME,
  appendix TEXT,
  subtotal DECIMAL(18,2) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- from src/app/api/delivery-note/users/route.js
CREATE TABLE IF NOT EXISTS `users` (
  `id` CHAR(24) PRIMARY KEY,
  `email` VARCHAR(255) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `phone_number` VARCHAR(255) DEFAULT '',
  `client` VARCHAR(255) DEFAULT '',
  `points` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME,
  `updated_at` DATETIME
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- from src/app/api/expenses/route.js
CREATE TABLE IF NOT EXISTS expenses (
  id CHAR(24) PRIMARY KEY,
  client VARCHAR(255) NOT NULL,
  title VARCHAR(255) NOT NULL,
  amount DECIMAL(18,2) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- from src/app/api/hr/attachments/[employeeId]/route.js

CREATE TABLE IF NOT EXISTS hr_attachments (
    id CHAR(24) NOT NULL,
    employee_id CHAR(24) NOT NULL,
    file_name VARCHAR(255) NOT NULL,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    KEY idx_hr_attachments_employee_id (employee_id),

    CONSTRAINT fk_hr_attachments_employee_id
        FOREIGN KEY (employee_id)
        REFERENCES hr_employees(id)
        ON DELETE CASCADE

) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_general_ci;


-- from src/app/api/hr/company-address/[username]/route.js
CREATE TABLE IF NOT EXISTS hr_companyaddress (
  id CHAR(24) PRIMARY KEY,
  username VARCHAR(255) NOT NULL,
  title VARCHAR(255) NOT NULL,
  address TEXT NOT NULL,
  `default` TINYINT(1) NOT NULL,
  client VARCHAR(255) NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- from src/app/api/hr/employee/route.js
CREATE TABLE IF NOT EXISTS hr_employees (
  id CHAR(24) PRIMARY KEY,
  first_name VARCHAR(255) NOT NULL,
  last_name VARCHAR(255) NOT NULL,
  phone_number VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  address VARCHAR(255) NOT NULL,
  role VARCHAR(255) NOT NULL,
  salary INT,
  allowance INT,
  compensation INT,
  annual_leave INT,
  hourly_rate INT,
  hours_worked INT,
  bonus INT,
  duration INT,
  staff_type VARCHAR(255) NOT NULL,
  employee_status VARCHAR(255) NOT NULL,
  emergency_name VARCHAR(255) NOT NULL,
  emergency_number VARCHAR(255) NOT NULL,
  emergency_relationship VARCHAR(255) NOT NULL,
  emergency_name2 VARCHAR(255),
  emergency_number2 VARCHAR(255),
  emergency_relationship2 VARCHAR(255),
  mailing_address VARCHAR(255),
  sick_leave INT NOT NULL,
  hkid VARCHAR(24) NOT NULL,
  start_date DATETIME NOT NULL,
  end_date DATETIME,
  client_id CHAR(24) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- from src/app/api/hr/employee/[id]/route.js

CREATE TABLE IF NOT EXISTS hr_annualleaverecords (
    id CHAR(24) NOT NULL,
    employee_id CHAR(24) NOT NULL,
    year INT NOT NULL,
    total_leave VARCHAR(255) NOT NULL,
    leave_used INT NOT NULL,
    leave_balance VARCHAR(255) NOT NULL,

    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    KEY idx_employee_year (employee_id, year),

    CONSTRAINT fk_hr_annualleaverecords_employee
        FOREIGN KEY (employee_id)
        REFERENCES hr_employees(id)
        ON DELETE CASCADE

) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_general_ci;


-- from src/app/api/hr/employee/[id]/photo/route.js
CREATE TABLE IF NOT EXISTS employee_photos (
  id CHAR(24) PRIMARY KEY,
  employee_id CHAR(24) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_employee_id (employee_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- from src/app/api/hr/events/route.js
CREATE TABLE IF NOT EXISTS hr_events (
  id CHAR(24) PRIMARY KEY,
  employee_id CHAR(24) NOT NULL,
  date VARCHAR(255) NOT NULL,
  start_time VARCHAR(255) NOT NULL,
  end_time VARCHAR(255) NOT NULL,
  description TEXT,
  color VARCHAR(255) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- from src/app/api/hr/salary-slip/[employeeId]/route.js

CREATE TABLE IF NOT EXISTS hr_salary_slip (
    id CHAR(24) NOT NULL,
    employeeId CHAR(24) DEFAULT NULL,
    date DATETIME DEFAULT NULL,
    startDate DATETIME DEFAULT NULL,
    endDate DATETIME DEFAULT NULL,
    payMethod VARCHAR(255) DEFAULT NULL,
    bankAcNumber VARCHAR(255) DEFAULT NULL,
    hourWorked VARCHAR(255) DEFAULT NULL,
    title VARCHAR(255) NOT NULL,
    client VARCHAR(255) NOT NULL,

    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    KEY idx_hr_salary_slip_employeeId (employeeId),

    CONSTRAINT fk_hr_salary_slip_employee
        FOREIGN KEY (employeeId)
        REFERENCES hr_employees(id)
        ON DELETE SET NULL

) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_general_ci;


-- from src/app/api/inventory/[id]/route.js
CREATE TABLE IF NOT EXISTS inventory_in_out (
  id CHAR(24) PRIMARY KEY,
  productId CHAR(24) NOT NULL,
  productName VARCHAR(255) NOT NULL,
  quantity INT NOT NULL,
  oldQuantity INT NOT NULL,
  newQuantity INT NOT NULL,
  date DATETIME NOT NULL,
  type VARCHAR(3) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- from src/app/api/invoices/quotations/route.js
CREATE TABLE IF NOT EXISTS `quotations` (
  `id` CHAR(24) NOT NULL,
  `name` JSON NOT NULL,
  `quotation_number` BIGINT NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `products` JSON NOT NULL,
  `tax` DECIMAL(18,2) NOT NULL DEFAULT 0,
  `discount` JSON NOT NULL DEFAULT '{}' COMMENT 'JSON object',
  `total` DECIMAL(18,2) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `terms` TEXT NOT NULL DEFAULT '',
  `notes` TEXT NOT NULL DEFAULT '',
  `appendix` TEXT NOT NULL DEFAULT '',
  `status` VARCHAR(255) NOT NULL DEFAULT 'draft',
  `phone_number` VARCHAR(255),
  `address` JSON,
  `client` VARCHAR(255) NOT NULL DEFAULT '',
  `valid_date` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `additional_contact` JSON,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- from src/app/api/logs/route.js
CREATE TABLE IF NOT EXISTS logs (
  id CHAR(24) PRIMARY KEY,
  username VARCHAR(255) NOT NULL,
  page VARCHAR(255) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  client CHAR(24),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_client (client)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- from src/app/api/newsletter/[id]/route.js
CREATE TABLE IF NOT EXISTS `newsletter` (
  `id` CHAR(24) PRIMARY KEY,
  `username` VARCHAR(255) NOT NULL,
  `subject` VARCHAR(255),
  `content` TEXT,
  `selectedTypes` JSON NOT NULL DEFAULT '[]',
  `recipients` JSON NOT NULL DEFAULT '[]',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- from src/app/api/newsletter/emails/prospects/route.js
CREATE TABLE IF NOT EXISTS prospects (
  id CHAR(24) PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  name JSON NOT NULL,
  phoneNumber VARCHAR(255) DEFAULT NULL,
  address JSON DEFAULT NULL,
  client VARCHAR(255) DEFAULT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- from src/app/api/notifications/[id]/route.js
CREATE TABLE IF NOT EXISTS notifications (
  id CHAR(24) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  `description` TEXT NOT NULL,
  `read` JSON,
  `deleted` JSON,
  `url` VARCHAR(255) DEFAULT '',
  `type` VARCHAR(255) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- from src/app/api/orders/stakeholders/add/route.js
CREATE TABLE IF NOT EXISTS stakeholders (
  id CHAR(24) PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  name_english VARCHAR(255) NOT NULL,
  name_chinese VARCHAR(255),
  phone_number VARCHAR(255) DEFAULT '',
  address_english VARCHAR(255),
  address_chinese VARCHAR(255),
  client VARCHAR(255) DEFAULT '',
  type VARCHAR(255) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- from src/app/api/recruitment/route.js
CREATE TABLE IF NOT EXISTS jobs (
  id CHAR(24) PRIMARY KEY,
  client VARCHAR(255) NOT NULL,
  position VARCHAR(255) NOT NULL,
  education TEXT,
  experience TEXT,
  company_profile TEXT,
  responsibility TEXT,
  requirement TEXT,
  status ENUM('active','hidden') NOT NULL,
  start_date DATETIME NOT NULL,
  end_date DATETIME NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- from src/app/api/settings/route.js
CREATE TABLE IF NOT EXISTS `settings` (
  `id` CHAR(24) PRIMARY KEY,
  `email` VARCHAR(255) DEFAULT NULL,
  `phoneNumber` VARCHAR(255) DEFAULT NULL,
  `address` VARCHAR(255) DEFAULT NULL,
  `addressCn` VARCHAR(255) DEFAULT NULL,
  `aboutUs` TEXT DEFAULT NULL,
  `aboutUsCn` TEXT DEFAULT NULL,
  `aboutUsImage` VARCHAR(255) DEFAULT NULL,
  `contactUsImage` VARCHAR(255) DEFAULT NULL,
  `companyImage` VARCHAR(255) DEFAULT NULL,
  `companyName` VARCHAR(255) DEFAULT NULL,
  `facebookUrl` VARCHAR(255) DEFAULT NULL,
  `instagramUrl` VARCHAR(255) DEFAULT NULL,
  `whatsappCountryCode` VARCHAR(255) DEFAULT NULL,
  `whatsappNumber` VARCHAR(255) DEFAULT NULL,
  `membershipPoint` TINYINT(1) DEFAULT NULL,
  `footerColumns` JSON DEFAULT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- from src/app/api/slider/route.js
CREATE TABLE IF NOT EXISTS `sliders` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `client` VARCHAR(255) NOT NULL,
  `title` VARCHAR(255) NULL,
  `description` TEXT NULL,
  `buttonText` VARCHAR(255) NULL,
  `buttonUrl` VARCHAR(255) NULL,
  `image` VARCHAR(255) NULL,
  `color` VARCHAR(50) NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- from src/app/api/stakeholder-types/route.js
CREATE TABLE IF NOT EXISTS stakeholder_types (
  id CHAR(24) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- from src/app/api/stock-transfer/route.js
CREATE TABLE IF NOT EXISTS stocktransfer (
  id CHAR(24) PRIMARY KEY,
  username VARCHAR(255) NOT NULL,
  title VARCHAR(255) NOT NULL,
  sku VARCHAR(255),
  productId CHAR(24) NOT NULL,
  variant TEXT,
  client VARCHAR(255) NOT NULL,
  transferFrom JSON NOT NULL,
  transferTo JSON NOT NULL,
  confirmed TINYINT(1) NOT NULL,
  manageVariants TINYINT(1) NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
