export const SAMPLE_SCHEMA = `
-- Employees table
CREATE TABLE IF NOT EXISTS employees (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  department TEXT NOT NULL,
  salary INTEGER NOT NULL,
  hire_date TEXT NOT NULL,
  manager_id INTEGER REFERENCES employees(id)
);

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price REAL NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY,
  employee_id INTEGER NOT NULL REFERENCES employees(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL,
  order_date TEXT NOT NULL,
  total_amount REAL NOT NULL
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_employees_department ON employees(department);
CREATE INDEX IF NOT EXISTS idx_employees_salary ON employees(salary);
CREATE INDEX IF NOT EXISTS idx_orders_employee_id ON orders(employee_id);
CREATE INDEX IF NOT EXISTS idx_orders_product_id ON orders(product_id);
CREATE INDEX IF NOT EXISTS idx_orders_date ON orders(order_date);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
`

export const SAMPLE_DATA = `
-- Employees
INSERT INTO employees (id, name, department, salary, hire_date, manager_id) VALUES
(1, 'Kim Minjun', 'Engineering', 95000, '2019-03-15', NULL),
(2, 'Lee Soyeon', 'Engineering', 88000, '2020-06-01', 1),
(3, 'Park Jihoon', 'Marketing', 72000, '2018-11-20', NULL),
(4, 'Choi Yuna', 'Engineering', 92000, '2019-08-10', 1),
(5, 'Jung Dohyun', 'Sales', 68000, '2021-01-15', NULL),
(6, 'Kang Seojin', 'Marketing', 75000, '2020-04-22', 3),
(7, 'Yoon Hajin', 'Engineering', 105000, '2017-07-03', NULL),
(8, 'Shin Eunji', 'Sales', 71000, '2020-09-14', 5),
(9, 'Han Woojin', 'Engineering', 87000, '2021-03-28', 7),
(10, 'Lim Chaeyoung', 'HR', 65000, '2019-12-01', NULL),
(11, 'Song Taehyuk', 'Engineering', 98000, '2018-05-17', 7),
(12, 'Jang Minji', 'Marketing', 69000, '2022-02-14', 3),
(13, 'Oh Seungmin', 'Sales', 73000, '2020-08-30', 5),
(14, 'Bae Jiwoo', 'HR', 62000, '2021-06-15', 10),
(15, 'Kwon Hyunwoo', 'Engineering', 91000, '2019-10-05', 1),
(16, 'Hwang Somin', 'Marketing', 78000, '2018-03-22', 3),
(17, 'Cho Dongwook', 'Engineering', 84000, '2022-01-10', 7),
(18, 'Moon Yerin', 'Sales', 67000, '2021-11-03', 5),
(19, 'Seo Junghwan', 'HR', 63000, '2020-07-19', 10),
(20, 'Yang Hayoon', 'Engineering', 96000, '2019-04-28', 1),
(21, 'Noh Sunwoo', 'Marketing', 71000, '2022-05-16', 3),
(22, 'Ahn Jiyeon', 'Engineering', 89000, '2020-10-12', 7),
(23, 'Woo Chanho', 'Sales', 74000, '2019-09-07', 5),
(24, 'Byun Sumin', 'HR', 66000, '2021-08-25', 10),
(25, 'Ryu Minseo', 'Engineering', 93000, '2018-12-18', 1);

-- Products
INSERT INTO products (id, name, category, price, stock) VALUES
(1, 'Laptop Pro 15', 'Electronics', 1299.99, 45),
(2, 'Wireless Mouse', 'Electronics', 29.99, 200),
(3, 'USB-C Hub', 'Electronics', 49.99, 150),
(4, 'Standing Desk', 'Furniture', 599.99, 30),
(5, 'Ergonomic Chair', 'Furniture', 449.99, 25),
(6, 'Monitor 27"', 'Electronics', 399.99, 60),
(7, 'Keyboard Mechanical', 'Electronics', 89.99, 120),
(8, 'Desk Lamp LED', 'Furniture', 39.99, 80),
(9, 'Webcam HD', 'Electronics', 69.99, 95),
(10, 'Notebook A5', 'Office', 12.99, 500),
(11, 'Pen Set Premium', 'Office', 24.99, 300),
(12, 'Whiteboard 48"', 'Office', 129.99, 40),
(13, 'Cable Organizer', 'Office', 15.99, 250),
(14, 'Monitor Arm', 'Furniture', 89.99, 55),
(15, 'Headphones NC', 'Electronics', 249.99, 75);

-- Orders
INSERT INTO orders (id, employee_id, product_id, quantity, order_date, total_amount) VALUES
(1, 1, 1, 1, '2024-01-15', 1299.99),
(2, 2, 7, 1, '2024-01-16', 89.99),
(3, 3, 10, 5, '2024-01-18', 64.95),
(4, 4, 6, 2, '2024-01-20', 799.98),
(5, 5, 2, 3, '2024-01-22', 89.97),
(6, 7, 1, 1, '2024-01-25', 1299.99),
(7, 8, 15, 1, '2024-02-01', 249.99),
(8, 9, 3, 2, '2024-02-03', 99.98),
(9, 10, 5, 1, '2024-02-05', 449.99),
(10, 11, 7, 2, '2024-02-08', 179.98),
(11, 1, 9, 1, '2024-02-10', 69.99),
(12, 12, 11, 3, '2024-02-12', 74.97),
(13, 13, 4, 1, '2024-02-15', 599.99),
(14, 15, 6, 1, '2024-02-18', 399.99),
(15, 16, 8, 2, '2024-02-20', 79.98),
(16, 2, 14, 1, '2024-02-22', 89.99),
(17, 20, 1, 1, '2024-02-25', 1299.99),
(18, 6, 12, 1, '2024-03-01', 129.99),
(19, 22, 15, 2, '2024-03-03', 499.98),
(20, 3, 13, 4, '2024-03-05', 63.96),
(21, 14, 5, 1, '2024-03-08', 449.99),
(22, 23, 2, 5, '2024-03-10', 149.95),
(23, 17, 3, 1, '2024-03-12', 49.99),
(24, 25, 7, 1, '2024-03-15', 89.99),
(25, 4, 9, 2, '2024-03-18', 139.98),
(26, 18, 10, 10, '2024-03-20', 129.90),
(27, 21, 6, 1, '2024-03-22', 399.99),
(28, 19, 11, 2, '2024-03-25', 49.98),
(29, 24, 8, 1, '2024-03-28', 39.99),
(30, 7, 4, 1, '2024-03-30', 599.99),
(31, 1, 15, 1, '2024-04-02', 249.99),
(32, 11, 1, 1, '2024-04-05', 1299.99),
(33, 9, 6, 1, '2024-04-08', 399.99),
(34, 5, 7, 2, '2024-04-10', 179.98),
(35, 8, 3, 3, '2024-04-12', 149.97),
(36, 15, 12, 1, '2024-04-15', 129.99),
(37, 22, 2, 2, '2024-04-18', 59.98),
(38, 16, 14, 2, '2024-04-20', 179.98),
(39, 6, 5, 1, '2024-04-22', 449.99),
(40, 13, 9, 1, '2024-04-25', 69.99);
`

export interface SampleQuery {
  label: string
  description: string
  sql: string
  category: 'index-scan' | 'full-scan' | 'join' | 'aggregate' | 'comparison'
}

export const SAMPLE_QUERIES: SampleQuery[] = [
  {
    label: 'Index Scan - Department',
    description: 'Uses idx_employees_department index to find Engineering employees',
    sql: `SELECT * FROM employees WHERE department = 'Engineering';`,
    category: 'index-scan',
  },
  {
    label: 'Index Scan - Salary Range',
    description: 'Uses idx_employees_salary for range query',
    sql: `SELECT name, salary FROM employees WHERE salary > 90000;`,
    category: 'index-scan',
  },
  {
    label: 'Full Table Scan',
    description: 'No index on name column - requires full scan',
    sql: `SELECT * FROM employees WHERE name LIKE '%Jun%';`,
    category: 'full-scan',
  },
  {
    label: 'Primary Key Lookup',
    description: 'Direct rowid lookup - fastest possible access',
    sql: `SELECT * FROM employees WHERE id = 7;`,
    category: 'index-scan',
  },
  {
    label: 'JOIN - Orders with Employees',
    description: 'Nested loop join using idx_orders_employee_id',
    sql: `SELECT e.name, o.order_date, o.total_amount
FROM orders o
JOIN employees e ON e.id = o.employee_id
WHERE e.department = 'Engineering'
ORDER BY o.total_amount DESC;`,
    category: 'join',
  },
  {
    label: 'Aggregate - Department Stats',
    description: 'Group by with TEMP B-TREE for grouping',
    sql: `SELECT department, COUNT(*) as cnt, AVG(salary) as avg_salary
FROM employees
GROUP BY department
ORDER BY avg_salary DESC;`,
    category: 'aggregate',
  },
  {
    label: 'Full Scan vs Index Scan',
    description: 'Compare: department (indexed) vs name (not indexed)',
    sql: `-- Try these two queries to compare:
-- Index scan:
SELECT * FROM employees WHERE department = 'Sales';
-- Full scan (change to this):
-- SELECT * FROM employees WHERE name = 'Kim Minjun';`,
    category: 'comparison',
  },
  {
    label: 'Subquery - Above Average Salary',
    description: 'Scalar subquery for average comparison',
    sql: `SELECT name, department, salary
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees);`,
    category: 'aggregate',
  },
]
