"use client"

import { useEffect, useState } from "react"
import { Plus, Search, Phone, Calendar, Car } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { supabase, isSupabaseConfigured } from "@/lib/supabase"
import type { Driver, Vehicle, User } from "@/lib/types"

export default function DriversPage() {
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [newDriver, setNewDriver] = useState({
    user_id: "",
    license_number: "",
    license_expiry: "",
    phone: "",
    address: "",
    assigned_vehicle_id: "",
  })

  useEffect(() => {
    fetchDrivers()
    fetchVehicles()
    fetchUsers()
  }, [])

  const fetchDrivers = async () => {
    try {
      if (!isSupabaseConfigured) {
        setDrivers([
          {
            id: "1",
            user_id: "1",
            license_number: "DL123456789",
            license_expiry: "2025-12-31",
            phone: "+1-555-0101",
            address: "123 Main St, City, State",
            assigned_vehicle_id: "1",
            created_at: "2024-01-01T00:00:00Z",
            updated_at: "2024-01-01T00:00:00Z",
            users: { full_name: "Mike Driver", email: "driver1@logistics.com" },
            vehicles: { make: "Ford", model: "Transit", license_plate: "ABC-123" },
          },
          {
            id: "2",
            user_id: "2",
            license_number: "DL987654321",
            license_expiry: "2026-06-30",
            phone: "+1-555-0102",
            address: "456 Oak Ave, City, State",
            assigned_vehicle_id: "2",
            created_at: "2024-01-01T00:00:00Z",
            updated_at: "2024-01-01T00:00:00Z",
            users: { full_name: "Lisa Transport", email: "driver2@logistics.com" },
            vehicles: { make: "Chevrolet", model: "Silverado", license_plate: "DEF-456" },
          },
        ])
        return
      }

      // Original Supabase code continues...
      const { data, error } = await supabase
        .from("drivers")
        .select(`
          *,
          users (
            full_name,
            email
          ),
          vehicles (
            make,
            model,
            license_plate
          )
        `)
        .order("created_at", { ascending: false })

      if (error) throw error
      setDrivers(data || [])
    } catch (error) {
      console.error("Error fetching drivers:", error)
    }
  }

  const fetchVehicles = async () => {
    try {
      const { data, error } = await supabase.from("vehicles").select("*").eq("status", "in_service").order("make")

      if (error) throw error
      setVehicles(data || [])
    } catch (error) {
      console.error("Error fetching vehicles:", error)
    }
  }

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase.from("users").select("*").eq("role", "driver").order("full_name")

      if (error) throw error
      setUsers(data || [])
    } catch (error) {
      console.error("Error fetching users:", error)
    }
  }

  const handleAddDriver = async () => {
    try {
      const { error } = await supabase.from("drivers").insert([newDriver])

      if (error) throw error

      setIsAddDialogOpen(false)
      setNewDriver({
        user_id: "",
        license_number: "",
        license_expiry: "",
        phone: "",
        address: "",
        assigned_vehicle_id: "",
      })
      fetchDrivers()
    } catch (error) {
      console.error("Error adding driver:", error)
    }
  }

  const filteredDrivers = drivers.filter((driver) => {
    const searchLower = searchTerm.toLowerCase()
    return (
      driver.users?.full_name?.toLowerCase().includes(searchLower) ||
      driver.users?.email?.toLowerCase().includes(searchLower) ||
      driver.license_number.toLowerCase().includes(searchLower) ||
      driver.phone?.toLowerCase().includes(searchLower)
    )
  })

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
  }

  const isLicenseExpiringSoon = (expiryDate: string) => {
    const expiry = new Date(expiryDate)
    const today = new Date()
    const daysUntilExpiry = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    return daysUntilExpiry <= 30 && daysUntilExpiry > 0
  }

  const isLicenseExpired = (expiryDate: string) => {
    const expiry = new Date(expiryDate)
    const today = new Date()
    return expiry < today
  }

  return (
    <div className="container mx-auto px-4 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Driver Management</h1>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Driver
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Add New Driver</DialogTitle>
              <DialogDescription>Register a new driver in the system.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="user">User Account</Label>
                <Select
                  value={newDriver.user_id}
                  onValueChange={(value) => setNewDriver({ ...newDriver, user_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select user account" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.full_name} ({user.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="license_number">License Number</Label>
                  <Input
                    id="license_number"
                    value={newDriver.license_number}
                    onChange={(e) => setNewDriver({ ...newDriver, license_number: e.target.value })}
                    placeholder="DL123456789"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="license_expiry">License Expiry</Label>
                  <Input
                    id="license_expiry"
                    type="date"
                    value={newDriver.license_expiry}
                    onChange={(e) => setNewDriver({ ...newDriver, license_expiry: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={newDriver.phone}
                  onChange={(e) => setNewDriver({ ...newDriver, phone: e.target.value })}
                  placeholder="+1-555-0123"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={newDriver.address}
                  onChange={(e) => setNewDriver({ ...newDriver, address: e.target.value })}
                  placeholder="123 Main St, City, State, ZIP"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="assigned_vehicle">Assigned Vehicle (Optional)</Label>
                <Select
                  value={newDriver.assigned_vehicle_id}
                  onValueChange={(value) => setNewDriver({ ...newDriver, assigned_vehicle_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select vehicle" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No vehicle assigned</SelectItem>
                    {vehicles.map((vehicle) => (
                      <SelectItem key={vehicle.id} value={vehicle.id}>
                        {vehicle.make} {vehicle.model} ({vehicle.license_plate})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" onClick={handleAddDriver}>
                Add Driver
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle>Driver Directory</CardTitle>
          <CardDescription>Manage driver information and assignments</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative mb-6">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search drivers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Driver Cards */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredDrivers.map((driver) => (
              <Card key={driver.id} className="relative">
                <CardHeader className="pb-4">
                  <div className="flex items-center space-x-4">
                    <Avatar>
                      <AvatarFallback>{getInitials(driver.users?.full_name || "Unknown")}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <CardTitle className="text-lg">{driver.users?.full_name}</CardTitle>
                      <CardDescription>{driver.users?.email}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center space-x-2 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{driver.phone || "No phone number"}</span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">License</span>
                      <div className="flex items-center space-x-2">
                        {isLicenseExpired(driver.license_expiry) ? (
                          <Badge variant="destructive">Expired</Badge>
                        ) : isLicenseExpiringSoon(driver.license_expiry) ? (
                          <Badge variant="secondary">Expiring Soon</Badge>
                        ) : (
                          <Badge className="bg-green-100 text-green-800">Valid</Badge>
                        )}
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground">{driver.license_number}</div>
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>Expires: {new Date(driver.license_expiry).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {driver.vehicles ? (
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Car className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Assigned Vehicle</span>
                      </div>
                      <div className="text-sm">
                        {driver.vehicles.make} {driver.vehicles.model}
                      </div>
                      <div className="text-sm text-muted-foreground">{driver.vehicles.license_plate}</div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Car className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">No Vehicle Assigned</span>
                      </div>
                    </div>
                  )}

                  {driver.address && (
                    <div className="text-sm text-muted-foreground">
                      <strong>Address:</strong> {driver.address}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredDrivers.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No drivers found matching your search.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
