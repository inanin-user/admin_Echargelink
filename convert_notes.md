
## src/app/(root)/customers/page.tsx
- backend_users table exists with columns: id, username, password, email, first_name, last_name, level, restriction, client, created_at, updated_at
- mysql_types/backendUser provides BackendUser type

## src/app/(root)/customers/page.tsx
- backend_users table exists with columns: id, username, password, email, first_name, last_name, level, restriction, client, created_at, updated_at
- mysql_types/backendUser provides BackendUser type

## src/app/(root)/deliverynote/[deliveryId]/edit/page.tsx
- clients table with column useWarehouseInventory
- delivery_notes table exists
- product_variants table columns: id, product_id, variantTrackInventory, warehouse_inventory, inventory (column names may differ)
- products table columns: id, track_inventory, warehouse_inventory, inventory
- toClient used to convert to client-friendly objects
- No missing type files

## src/app/(root)/deliverynote/[deliveryId]/edit/page.tsx
- clients table with useWarehouseInventory
- delivery_notes table
- product_variants table columns variant_track_inventory, warehouse_inventory, inventory
- products table columns track_inventory, warehouse_inventory, inventory

## src/app/(root)/deliverynote/[deliveryId]/page.tsx
- delivery_notes table has id column matching Mongo ObjectId string.
- clients.name is unique.
- client?.useWarehouseInventory may be undefined if client not found.
- objectIdHexRegex imported from @/lib/regex.
- mysql_types/deliveryNote and clients exist.
- No additional joins needed.

## src/app/(root)/deliverynote/[deliveryId]/page.tsx
- delivery_notes table id column matches ObjectId string.
- clients.name unique.
- toClient converts rows to plain objects with _id.
- objectIdHexRegex imported.
- mysql_types/deliveryNote and clients exist.

## src/app/(root)/deliverynote/add/page.tsx
- Uses MySQL table 'clients' with columns 'name' and 'useWarehouseInventory'.
- Assumes getCurrentUser returns an object with a 'client' string field.
- Assumes db.query returns [rows, fields] as in mysql2.

## src/app/(root)/document/page.tsx
* Removed fs import and file system logic – directory creation is done elsewhere
* No database queries; no MySQL types required

## src/app/(root)/inventory/page.tsx
- Removed unused imports.
- No database queries present; file is a server component.

## src/app/(root)/invoices/[id]/edit/page.tsx
- Table invoices: id, invoice_number, client, title, products, customer_info, discount, status, payment_type, total, due_date, appendix, subtotal, created_at, updated_at
- Table clients: id, name, useWarehouseInventory
- Used InvoiceRow and Client types
- Assumes invoice id is numeric; if string use different type
- No special joins required

## src/app/(root)/invoices/[id]/edit/page.tsx
- Table invoices exists with columns: id, invoice_number, client, title, products, customer_info, discount, status, payment_type, total, due_date, appendix, subtotal, created_at, updated_at.
- Table clients exists with columns: id, name, useWarehouseInventory, created_at, updated_at.

## src/app/(root)/invoices/[id]/page.tsx
- invoices table has columns matching InvoiceRow type.
- getCurrentUser returns an object with a client property that matches Client type.
- No Mongoose/MongoDB usage after conversion.

## src/app/(root)/invoices/[id]/page.tsx
- toClient handles id->_id and Date formatting.
- InvoiceRow type maps to client structure.
- CurrentUser.client is already client type.

## src/app/(root)/invoices/add/page.tsx
- clients table exists with columns id, name, useWarehouseInventory
- db.query returns [rows, fields]
- Client type defined in @/mysql_types/clients
- getCurrentUser returns an object with a client string

## src/app/(root)/layout.tsx
- Table backend_users has id column.
- Table settings has column companyImage.
- BackendUser type exists in @/mysql_types/admin.
- Settings type exists in @/mysql_types/settings.

## src/app/(root)/members/page.tsx
- Table: backend_users (id, username, password, email, first_name, last_name, level, restriction, client, created_at, updated_at)
- Type file: @/mysql_types/backendUser exporting BackendUserRow
- No special column name mismatches
- toClient handles id->_id conversion and Date->ISO

## src/app/(root)/orders/[orderId]/edit/page.tsx
- Uses tables: clients, orders, products, product_variants
- Assumes product_variants has column warehouse_inventory JSON
- Assumes variant.parent product has column variant_track_inventory
- Assumes client has column useWarehouseInventory
- Requires JSDoc typedefs: Client, OrderRow, Product, Variant
- toClient helper converts id to _id and dates
- objectIdHexRegex used for id validation
- No Mongoose models used

## src/app/(root)/orders/[orderId]/edit/page.tsx
- Uses tables: clients, orders, products, product_variants
- Assumes product_variants has column warehouse_inventory JSON
- Assumes variant.parent product has column variant_track_inventory
- Assumes client has column useWarehouseInventory
- Requires JSDoc typedefs: Client, OrderRow, Product, Variant
- toClient helper converts id to _id and dates
- objectIdHexRegex used for id validation

## src/app/(root)/orders/[orderId]/page.tsx
- orders table has columns matching OrderRow (id, name, orderNumber, etc.)
- objectIdHexRegex utility exists at @/lib/objectIdHexRegex
- toClient helper converts MySQL row to plain object with _id, dates as ISO strings

## src/app/(root)/orders/add/page.tsx
- Table clients has columns id, name, useWarehouseInventory
- currentUser.client is a string matching clients.name
- client.useWarehouseInventory is a boolean
- If client is not found, useWarehouseInventory defaults to false

## src/app/(root)/orders/add/page.tsx
- Table clients has columns id, name, useWarehouseInventory
- currentUser.client is a string matching clients.name
- client.useWarehouseInventory is a boolean
- toClient converts row to client object suitable for client component
- If client is not found, useWarehouseInventory defaults to false

## src/lib/createFormattedWarehouse.js
- Assumes a `warehouses` table exists with columns used by the application.
- Returns plain objects; further shaping can be done in the consumer.

## src/lib/createFormattedWarehouse.js
- Assumes a `warehouses` table exists with columns id, name, code, location, etc.
- Returns typed Warehouse objects.

## src/app/(root)/product/add/page.tsx
- Removed MongoDB connection; uses MySQL helper.
- createFormattedWarehouse returns an array of Warehouse objects.
- No client-side database calls.

## src/app/(root)/product/edit/[id]/page.tsx
- Uses db.query from '@/lib/db'.
- Clients table has column useWarehouseInventory.
- Query returns rows array with Client type.

## src/app/(root)/product/page.tsx
- clients table has column `useWarehouseInventory` of type TINYINT(1)
- mysql query returns rows array
- toClient is used for client components, but ProductList likely expects plain JS object; we pass useWarehouseInventory directly.

## src/app/(root)/quotations/[quotationId]/edit/page.tsx
- Removed MongoDB helper sanitizeMongooseObject.
- Converted all queries to parameterized MySQL.
- Used JSON.parse(JSON.stringify(...)) to shallow copy objects.
- Assumes `variant.warehouse_inventory` and `product.warehouse_inventory` columns contain JSON/text.
- Assumes boolean columns are TINYINT(1) and coerced to JS booleans.
- Client lookup uses `name`; if not unique, LIMIT 1.
- No toClient conversion needed as data remains server side.

## src/app/(root)/quotations/[quotationId]/edit/page.tsx
- Added toClient conversion before passing to client component.
- All DB queries are parameterized.
- JSON fields assumed to be stored as JSON/text.
- Boolean fields coerced by JS.
- No MongoDB helper remaining.

## src/app/(root)/quotations/[quotationId]/page.tsx
- Uses table `quotations` with columns id, name, quotation_number, email, products, tax, discount, total, title, terms, notes, appendix, status, phone_number, address, client, valid_date, additional_contact, created_at, updated_at.
- Uses table `clients` with columns id, name, useWarehouseInventory, created_at, updated_at.
- `getCurrentUser()` returns an object with `client` property.
- `toClient()` converts MySQL row to client-friendly format.
- No other joins or complex fields required.

## src/app/(root)/quotations/add/page.tsx
- clients table has columns: id, name, useWarehouseInventory, created_at, updated_at
- Client type imported from @/mysql_types/clients
- db.query returns [rows]
- No client-side MongoDB code

## src/app/(root)/recruitment/edit/[id]/page.tsx
- Removed unused connectMongoDB import.
- No database queries present. File unchanged otherwise.

## src/app/(root)/settings/page.tsx
- Uses backend_users table.
- BackendUserRow type is defined in @/mysql_types/backendUser.

## src/app/(root)/settings/page.tsx
- Uses backend_users table.
- BackendUserRow type is defined in @/mysql_types/backendUser.

## src/app/(root)/stocktake/page.tsx
- Removed MongoDB connection call as not needed for server component.
- StockTakeComponent is assumed to handle data fetching via server actions or route handlers.

## src/app/(root)/stocktransfer/page.tsx
- clients table columns: id, name, useWarehouseInventory
- useWarehouseInventory is a boolean column (TINYINT(1))

## src/app/(root)/warehouse/page.tsx
- Uses clients table for name lookup.
- Assumes clients.name is unique.
- No additional columns needed beyond useWarehouseInventory.
- The query uses SELECT * and casts to Client type.
- clientRows is a tuple from db.query; cast accordingly.
- No need to connectMongoDB.
- The currentUser is not used further.
- The page is server component.
- Type Client from @/mysql_types/clients.
- db is exported from src/lib/db.
- No MongoDB usage.
- All imports updated.

## src/lib/createFormattedWarehouse.js
- Table: warehouses
- Type file: @/mysql_types/warehouses
- No additional assumptions

## src/lib/createFormattedWarehouse.js
- Table: warehouses
- Type file: @/mysql_types/warehouses
- Used toClient to convert data for client components

## src/lib/getCurrentUser.js
- backend_users table columns: id, username, password, email, first_name, last_name, level, restriction, client, created_at, updated_at
- Using BackendUserRow type from @/mysql_types/backendUser
- No client-side usage of db.query

## src/lib/getCurrentUser.js
- backend_users table columns: id, username, password, email, first_name, last_name, level, restriction, client, created_at, updated_at
- Using BackendUserRow type from @/mysql_types/backendUser
- Wrapped return with toClient to format id and dates

## src/lib/mongodb.js
- Replaced MongoDB connection with MySQL pool import from src/lib/db.
- connectMySQL simply returns the existing pool; no caching needed.
- Assumes src/lib/db.ts exports a mysql2/promise Pool instance.
- No other tables or types required for this helper.
