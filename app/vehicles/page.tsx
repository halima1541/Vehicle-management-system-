"use client"

import { useEffect, useState } from "react"
import { Plus, Search, Filter, MoreHorizontal, Edit, Trash2, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
import type { Vehicle, VehicleCategory } from "@/lib/types"

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [categories, setCategories] = useState<VehicleCategory[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [newVehicle, setNewVehicle] = useState({
    make: "",
    model: "",
    year: new Date().getFullYear(),
    vin: "",
    license_plate: "",
    current_mileage: 0,
    acquisition_date: "",
    status: "in_service",
    category_id: "",
    department: "",
    project: "",
  })

  useEffect(() => {
    fetchVehicles()
    fetchCategories()
  }, [])

  const fetchVehicles = async () => {
    try {
      if (!isSupabaseConfigured) {
        // Mock vehicle data
        setVehicles([
          {
            id: "1",
            make: "Ford",
            model: "Transit",
            year: 2022,
            vin: "1FTBW2CM6NKA12345",
            license_plate: "ABC-123",
            current_mileage: 45000,
            acquisition_date: "2022-01-15",
            status: "in_service" as const,
            category_id: "1",
            department: "Delivery",
            project: "",
            created_at: "2022-01-15T00:00:00Z",
            updated_at: "2022-01-15T00:00:00Z",
            vehicle_categories: { name: "Van", description: "Medium-sized vehicles" },
          },
          {
            id: "2",
            make: "Chevrolet",
            model: "Silverado",
            year: 2021,
            vin: "1GCUYDED5MZ123456",
            license_plate: "DEF-456",
            current_mileage: 62000,
            acquisition_date: "2021-03-20",
            status: "in_service" as const,
            category_id: "2",
            department: "Logistics",
            project: "",
            created_at: "2021-03-20T00:00:00Z",
            updated_at: "2021-03-20T00:00:00Z",
            vehicle_categories: { name: "Truck", description: "Heavy-duty vehicles" },
          },
          {
            id: "3",
            make: "Toyota",
            model: "Camry",
            year: 2023,
            vin: "4T1C11AK5NU123789",
            license_plate: "GHI-789",
            current_mileage: 28000,
            acquisition_date: "2023-05-10",
            status: "under_maintenance" as const,
            category_id: "3",
            department: "Management",
            project: "",
            created_at: "2023-05-10T00:00:00Z",
            updated_at: "2023-05-10T00:00:00Z",
            vehicle_categories: { name: "Car", description: "Passenger vehicles" },
          },
        ])
        return
      }

      // Original Supabase code
      const { data, error } = await supabase
        .from("vehicles")
        .select(`
          *,
          vehicle_categories (
            name,
            description
          )
        `)
        .order("created_at", { ascending: false })

      if (error) throw error
      setVehicles(data || [])
    } catch (error) {
      console.error("Error fetching vehicles:", error)
    }
  }

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase.from("vehicle_categories").select("*").order("name")

      if (error) throw error
      setCategories(data || [])
    } catch (error) {
      console.error("Error fetching categories:", error)
    }
  }

  const handleAddVehicle = async () => {
    try {
      const { error } = await supabase.from("vehicles").insert([newVehicle])

      if (error) throw error

      setIsAddDialogOpen(false)
      setNewVehicle({
        make: "",
        model: "",
        year: new Date().getFullYear(),
        vin: "",
        license_plate: "",
        current_mileage: 0,
        acquisition_date: "",
        status: "in_service",
        category_id: "",
        department: "",
        project: "",
      })
      fetchVehicles()
    } catch (error) {
      console.error("Error adding vehicle:", error)
    }
  }

  const filteredVehicles = vehicles.filter((vehicle) => {
    const matchesSearch =
      vehicle.make.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicle.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicle.license_plate.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicle.vin.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" || vehicle.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "in_service":
        return <Badge className="bg-green-100 text-green-800">In Service</Badge>
      case "out_of_service":
        return <Badge className="bg-red-100 text-red-800">Out of Service</Badge>
      case "under_maintenance":
        return <Badge className="bg-yellow-100 text-yellow-800">Under Maintenance</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  return (
    <div className="container mx-auto px-4 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Vehicle Management</h1>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Vehicle
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Add New Vehicle</DialogTitle>
              <DialogDescription>Enter the details for the new vehicle.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="make">Make</Label>
                  <Input
                    id="make"
                    value={newVehicle.make}
                    onChange={(e) => setNewVehicle({ ...newVehicle, make: e.target.value })}
                    placeholder="Ford, Toyota, etc."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="model">Model</Label>
                  <Input
                    id="model"
                    value={newVehicle.model}
                    onChange={(e) => setNewVehicle({ ...newVehicle, model: e.target.value })}
                    placeholder="Transit, Camry, etc."
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="year">Year</Label>
                  <Input
                    id="year"
                    type="number"
                    value={newVehicle.year}
                    onChange={(e) => setNewVehicle({ ...newVehicle, year: Number.parseInt(e.target.value) })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={newVehicle.category_id}
                    onValueChange={(value) => setNewVehicle({ ...newVehicle, category_id: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="vin">VIN</Label>
                  <Input
                    id="vin"
                    value={newVehicle.vin}
                    onChange={(e) => setNewVehicle({ ...newVehicle, vin: e.target.value })}
                    placeholder="17-character VIN"
                    maxLength={17}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="license_plate">License Plate</Label>
                  <Input
                    id="license_plate"
                    value={newVehicle.license_plate}
                    onChange={(e) => setNewVehicle({ ...newVehicle, license_plate: e.target.value })}
                    placeholder="ABC-123"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="mileage">Current Mileage</Label>
                  <Input
                    id="mileage"
                    type="number"
                    value={newVehicle.current_mileage}
                    onChange={(e) => setNewVehicle({ ...newVehicle, current_mileage: Number.parseInt(e.target.value) })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="acquisition_date">Acquisition Date</Label>
                  <Input
                    id="acquisition_date"
                    type="date"
                    value={newVehicle.acquisition_date}
                    onChange={(e) => setNewVehicle({ ...newVehicle, acquisition_date: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="department">Department</Label>
                  <Input
                    id="department"
                    value={newVehicle.department}
                    onChange={(e) => setNewVehicle({ ...newVehicle, department: e.target.value })}
                    placeholder="Delivery, Logistics, etc."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="project">Project</Label>
                  <Input
                    id="project"
                    value={newVehicle.project}
                    onChange={(e) => setNewVehicle({ ...newVehicle, project: e.target.value })}
                    placeholder="Optional project assignment"
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" onClick={handleAddVehicle}>
                Add Vehicle
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Vehicle Fleet Overview</CardTitle>
          <CardDescription>Manage and track all vehicles in your fleet</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search vehicles..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="in_service">In Service</SelectItem>
                <SelectItem value="out_of_service">Out of Service</SelectItem>
                <SelectItem value="under_maintenance">Under Maintenance</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Vehicle Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Vehicle</TableHead>
                  <TableHead>License Plate</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Mileage</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredVehicles.map((vehicle) => (
                  <TableRow key={vehicle.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {vehicle.year} {vehicle.make} {vehicle.model}
                        </div>
                        <div className="text-sm text-muted-foreground">VIN: {vehicle.vin}</div>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono">{vehicle.license_plate}</TableCell>
                    <TableCell>{vehicle.vehicle_categories?.name || "N/A"}</TableCell>
                    <TableCell>{getStatusBadge(vehicle.status)}</TableCell>
                    <TableCell>{vehicle.current_mileage.toLocaleString()} miles</TableCell>
                    <TableCell>{vehicle.department || "N/A"}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit Vehicle
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <FileText className="mr-2 h-4 w-4" />
                            View Documents
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-red-600">
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete Vehicle
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
