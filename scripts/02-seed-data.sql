-- Seed data for Vehicle Management System

-- Insert vehicle categories
INSERT INTO vehicle_categories (name, description) VALUES
('Truck', 'Heavy-duty vehicles for cargo transport'),
('Van', 'Medium-sized vehicles for deliveries'),
('Car', 'Passenger vehicles for personnel transport'),
('Motorcycle', 'Two-wheeled vehicles for quick deliveries');

-- Insert sample users
INSERT INTO users (email, full_name, role) VALUES
('admin@logistics.com', 'John Admin', 'admin'),
('fleet@logistics.com', 'Sarah Fleet', 'fleet_manager'),
('driver1@logistics.com', 'Mike Driver', 'driver'),
('driver2@logistics.com', 'Lisa Transport', 'driver'),
('mechanic@logistics.com', 'Bob Mechanic', 'maintenance');

-- Insert sample vehicles
INSERT INTO vehicles (make, model, year, vin, license_plate, current_mileage, acquisition_date, status, category_id, department) 
SELECT 
  'Ford', 'Transit', 2022, '1FTBW2CM6NKA12345', 'ABC-123', 45000, '2022-01-15', 'in_service', c.id, 'Delivery'
FROM vehicle_categories c WHERE c.name = 'Van'
UNION ALL
SELECT 
  'Chevrolet', 'Silverado', 2021, '1GCUYDED5MZ123456', 'DEF-456', 62000, '2021-03-20', 'in_service', c.id, 'Logistics'
FROM vehicle_categories c WHERE c.name = 'Truck'
UNION ALL
SELECT 
  'Toyota', 'Camry', 2023, '4T1C11AK5NU123789', 'GHI-789', 28000, '2023-05-10', 'under_maintenance', c.id, 'Management'
FROM vehicle_categories c WHERE c.name = 'Car'
UNION ALL
SELECT 
  'Honda', 'Pilot', 2020, '5FNYF6H91LB123456', 'JKL-012', 78000, '2020-08-12', 'in_service', c.id, 'Delivery'
FROM vehicle_categories c WHERE c.name = 'Van';

-- Insert sample drivers
INSERT INTO drivers (user_id, license_number, license_expiry, phone, address, assigned_vehicle_id)
SELECT 
  u.id, 'DL123456789', '2025-12-31', '+1-555-0101', '123 Main St, City, State', v.id
FROM users u, vehicles v 
WHERE u.email = 'driver1@logistics.com' AND v.license_plate = 'ABC-123'
UNION ALL
SELECT 
  u.id, 'DL987654321', '2026-06-30', '+1-555-0102', '456 Oak Ave, City, State', v.id
FROM users u, vehicles v 
WHERE u.email = 'driver2@logistics.com' AND v.license_plate = 'DEF-456';

-- Insert sample maintenance schedules
INSERT INTO maintenance_schedules (vehicle_id, service_type, interval_type, interval_value, last_service_date, last_service_mileage, next_due_date, next_due_mileage)
SELECT 
  v.id, 'Oil Change', 'mileage', 5000, '2024-10-15', 40000, '2025-02-15', 45000
FROM vehicles v WHERE v.license_plate = 'ABC-123'
UNION ALL
SELECT 
  v.id, 'Tire Rotation', 'mileage', 10000, '2024-08-20', 35000, '2025-01-20', 45000
FROM vehicles v WHERE v.license_plate = 'ABC-123'
UNION ALL
SELECT 
  v.id, 'Oil Change', 'mileage', 5000, '2024-11-01', 58000, '2025-03-01', 63000
FROM vehicles v WHERE v.license_plate = 'DEF-456';

-- Insert sample maintenance records
INSERT INTO maintenance_records (vehicle_id, service_type, service_date, mileage, cost, parts_used, mechanic_vendor, description, status, created_by)
SELECT 
  v.id, 'Oil Change', '2024-10-15', 40000, 85.50, 'Oil filter, 5W-30 oil', 'Quick Lube Plus', 'Regular oil change service', 'completed', u.id
FROM vehicles v, users u 
WHERE v.license_plate = 'ABC-123' AND u.role = 'maintenance'
UNION ALL
SELECT 
  v.id, 'Brake Inspection', '2024-09-20', 61000, 150.00, 'Brake pads (front)', 'City Auto Repair', 'Replaced front brake pads', 'completed', u.id
FROM vehicles v, users u 
WHERE v.license_plate = 'DEF-456' AND u.role = 'maintenance';

-- Insert sample fuel records
INSERT INTO fuel_records (vehicle_id, driver_id, fuel_date, quantity, cost, odometer_reading, fuel_type, station_name)
SELECT 
  v.id, d.id, '2024-12-15', 45.2, 135.60, 44800, 'gasoline', 'Shell Station'
FROM vehicles v, drivers d 
WHERE v.license_plate = 'ABC-123' AND d.license_number = 'DL123456789'
UNION ALL
SELECT 
  v.id, d.id, '2024-12-10', 38.5, 115.50, 44200, 'gasoline', 'BP Station'
FROM vehicles v, drivers d 
WHERE v.license_plate = 'ABC-123' AND d.license_number = 'DL123456789'
UNION ALL
SELECT 
  v.id, d.id, '2024-12-18', 52.1, 156.30, 61800, 'diesel', 'Exxon Station'
FROM vehicles v, drivers d 
WHERE v.license_plate = 'DEF-456' AND d.license_number = 'DL987654321';

-- Insert sample repair records
INSERT INTO repair_records (vehicle_id, fault_description, repair_status, estimated_cost, actual_cost, repair_date, completion_date, mechanic_vendor, parts_used, created_by)
SELECT 
  v.id, 'Engine making unusual noise, possible timing belt issue', 'completed', 450.00, 425.00, '2024-11-20', '2024-11-22', 'Downtown Auto Repair', 'Timing belt, tensioner pulley', u.id
FROM vehicles v, users u 
WHERE v.license_plate = 'GHI-789' AND u.role = 'maintenance'
UNION ALL
SELECT 
  v.id, 'Air conditioning not cooling properly', 'in_repair', 200.00, NULL, '2024-12-20', NULL, 'AC Specialists Inc', NULL, u.id
FROM vehicles v, users u 
WHERE v.license_plate = 'JKL-012' AND u.role = 'maintenance';
