export interface Vehicle {
  id: string
  make: string
  model: string
  year: number
  vin: string
  license_plate: string
  current_mileage: number
  acquisition_date: string
  status: "in_service" | "out_of_service" | "under_maintenance"
  category_id: string
  department?: string
  project?: string
  created_at: string
  updated_at: string
  vehicle_categories?: {
    name: string
    description: string
  }
}

export interface Driver {
  id: string
  user_id: string
  license_number: string
  license_expiry: string
  phone?: string
  address?: string
  assigned_vehicle_id?: string
  created_at: string
  updated_at: string
  users?: {
    full_name: string
    email: string
  }
  vehicles?: {
    make: string
    model: string
    license_plate: string
  }
}

export interface MaintenanceRecord {
  id: string
  vehicle_id: string
  service_type: string
  service_date: string
  mileage?: number
  cost?: number
  parts_used?: string
  mechanic_vendor?: string
  description?: string
  status: "scheduled" | "in_progress" | "completed"
  created_by?: string
  created_at: string
  vehicles?: {
    make: string
    model: string
    license_plate: string
  }
}

export interface FuelRecord {
  id: string
  vehicle_id: string
  driver_id?: string
  fuel_date: string
  quantity: number
  cost: number
  odometer_reading: number
  fuel_type: string
  station_name?: string
  created_at: string
  vehicles?: {
    make: string
    model: string
    license_plate: string
  }
  drivers?: {
    users?: {
      full_name: string
    }
  }
}

export interface RepairRecord {
  id: string
  vehicle_id: string
  fault_description: string
  repair_status: "reported" | "diagnosed" | "in_repair" | "completed"
  estimated_cost?: number
  actual_cost?: number
  repair_date?: string
  completion_date?: string
  mechanic_vendor?: string
  parts_used?: string
  created_by?: string
  created_at: string
  updated_at: string
  vehicles?: {
    make: string
    model: string
    license_plate: string
  }
}

export interface VehicleCategory {
  id: string
  name: string
  description?: string
  created_at: string
}

export interface User {
  id: string
  email: string
  full_name: string
  role: "admin" | "fleet_manager" | "driver" | "maintenance"
  created_at: string
  updated_at: string
}
