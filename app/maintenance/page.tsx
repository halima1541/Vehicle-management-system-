"use client"

import { useEffect, useState } from "react"
import { Plus, Calendar, Wrench, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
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
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { supabase, isSupabaseConfigured } from "@/lib/supabase"
import type { MaintenanceRecord, Vehicle } from "@/lib/types"

export default function MaintenancePage() {
  const [maintenanceRecords, setMaintenanceRecords] = useState<MaintenanceRecord[]>([])
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [newRecord, setNewRecord] = useState({
    vehicle_id: "",
    service_type: "",
    service_date: "",
    mileage: 0,
    cost: 0,
    parts_used: "",
    mechanic_vendor: "",
    description: "",
    status: "scheduled",
  })

  useEffect(() => {
    fetchMaintenanceRecords()
    fetchVehicles()
  }, [])

  const fetchMaintenanceRecords = async () => {
    try {
      if (!isSupabaseConfigured) {
        setMaintenanceRecords([
          {
            id: "1",
            vehicle_id: "1",
            service_type: "Oil Change",
            service_date: "2024-10-15",
            mileage: 40000,
            cost: 85.5,
            parts_used: "Oil filter, 5W-30 oil",
            mechanic_vendor: "Quick Lube Plus",
            description: "Regular oil change service",
            status: "completed" as const,
            created_by: "1",
            created_at: "2024-10-15T00:00:00Z",
            vehicles: { make: "Ford", model: "Transit", license_plate: "ABC-123" },
          },
          {
            id: "2",
            vehicle_id: "2",
            service_type: "Brake Inspection",
            service_date: "2024-12-25",
            mileage: 62000,
            cost: 150.0,
            parts_used: "",
            mechanic_vendor: "City Auto Repair",
            description: "Scheduled brake inspection",
            status: "scheduled" as const,
            created_by: "1",
            created_at: "2024-12-20T00:00:00Z",
            vehicles: { make: "Chevrolet", model: "Silverado", license_plate: "DEF-456" },
          },
        ])
        return
      }

      // Original Supabase code continues...
      const { data, error } = await supabase
        .from("maintenance_records")
        .select(`
          *,
          vehicles (
            make,
            model,
            license_plate
          )
        `)
        .order("service_date", { ascending: false })

      if (error) throw error
      setMaintenanceRecords(data || [])
    } catch (error) {
      console.error("Error fetching maintenance records:", error)
    }
  }

  const fetchVehicles = async () => {
    try {
      const { data, error } = await supabase.from("vehicles").select("*").order("make")

      if (error) throw error
      setVehicles(data || [])
    } catch (error) {
      console.error("Error fetching vehicles:", error)
    }
  }

  const handleAddRecord = async () => {
    try {
      const { error } = await supabase.from("maintenance_records").insert([newRecord])

      if (error) throw error

      setIsAddDialogOpen(false)
      setNewRecord({
        vehicle_id: "",
        service_type: "",
        service_date: "",
        mileage: 0,
        cost: 0,
        parts_used: "",
        mechanic_vendor: "",
        description: "",
        status: "scheduled",
      })
      fetchMaintenanceRecords()
    } catch (error) {
      console.error("Error adding maintenance record:", error)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return (
          <Badge className="bg-green-100 text-green-800">
            <CheckCircle className="mr-1 h-3 w-3" />
            Completed
          </Badge>
        )
      case "in_progress":
        return (
          <Badge className="bg-blue-100 text-blue-800">
            <Wrench className="mr-1 h-3 w-3" />
            In Progress
          </Badge>
        )
      case "scheduled":
        return (
          <Badge className="bg-yellow-100 text-yellow-800">
            <Calendar className="mr-1 h-3 w-3" />
            Scheduled
          </Badge>
        )
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const scheduledRecords = maintenanceRecords.filter((record) => record.status === "scheduled")
  const inProgressRecords = maintenanceRecords.filter((record) => record.status === "in_progress")
  const completedRecords = maintenanceRecords.filter((record) => record.status === "completed")

  return (
    <div className="container mx-auto px-4 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Maintenance Management</h1>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Schedule Maintenance
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Schedule Maintenance</DialogTitle>
              <DialogDescription>Create a new maintenance record for a vehicle.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="vehicle">Vehicle</Label>
                  <Select
                    value={newRecord.vehicle_id}
                    onValueChange={(value) => setNewRecord({ ...newRecord, vehicle_id: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select vehicle" />
                    </SelectTrigger>
                    <SelectContent>
                      {vehicles.map((vehicle) => (
                        <SelectItem key={vehicle.id} value={vehicle.id}>
                          {vehicle.make} {vehicle.model} ({vehicle.license_plate})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="service_type">Service Type</Label>
                  <Input
                    id="service_type"
                    value={newRecord.service_type}
                    onChange={(e) => setNewRecord({ ...newRecord, service_type: e.target.value })}
                    placeholder="Oil Change, Brake Service, etc."
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="service_date">Service Date</Label>
                  <Input
                    id="service_date"
                    type="date"
                    value={newRecord.service_date}
                    onChange={(e) => setNewRecord({ ...newRecord, service_date: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="mileage">Mileage</Label>
                  <Input
                    id="mileage"
                    type="number"
                    value={newRecord.mileage}
                    onChange={(e) => setNewRecord({ ...newRecord, mileage: Number.parseInt(e.target.value) })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cost">Cost ($)</Label>
                  <Input
                    id="cost"
                    type="number"
                    step="0.01"
                    value={newRecord.cost}
                    onChange={(e) => setNewRecord({ ...newRecord, cost: Number.parseFloat(e.target.value) })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="mechanic_vendor">Mechanic/Vendor</Label>
                  <Input
                    id="mechanic_vendor"
                    value={newRecord.mechanic_vendor}
                    onChange={(e) => setNewRecord({ ...newRecord, mechanic_vendor: e.target.value })}
                    placeholder="Service provider name"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="parts_used">Parts Used</Label>
                <Input
                  id="parts_used"
                  value={newRecord.parts_used}
                  onChange={(e) => setNewRecord({ ...newRecord, parts_used: e.target.value })}
                  placeholder="List of parts used"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newRecord.description}
                  onChange={(e) => setNewRecord({ ...newRecord, description: e.target.value })}
                  placeholder="Additional details about the service"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" onClick={handleAddRecord}>
                Schedule Maintenance
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Scheduled</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{scheduledRecords.length}</div>
            <p className="text-xs text-muted-foreground">Upcoming maintenance</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{inProgressRecords.length}</div>
            <p className="text-xs text-muted-foreground">Currently being serviced</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedRecords.length}</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>
      </div>

      {/* Maintenance Records */}
      <Card>
        <CardHeader>
          <CardTitle>Maintenance Records</CardTitle>
          <CardDescription>Track all maintenance activities across your fleet</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all" className="w-full">
            <TabsList>
              <TabsTrigger value="all">All Records</TabsTrigger>
              <TabsTrigger value="scheduled">Scheduled</TabsTrigger>
              <TabsTrigger value="in_progress">In Progress</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="space-y-4">
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Vehicle</TableHead>
                      <TableHead>Service Type</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Cost</TableHead>
                      <TableHead>Vendor</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {maintenanceRecords.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">
                              {record.vehicles?.make} {record.vehicles?.model}
                            </div>
                            <div className="text-sm text-muted-foreground">{record.vehicles?.license_plate}</div>
                          </div>
                        </TableCell>
                        <TableCell>{record.service_type}</TableCell>
                        <TableCell>{new Date(record.service_date).toLocaleDateString()}</TableCell>
                        <TableCell>{getStatusBadge(record.status)}</TableCell>
                        <TableCell>${record.cost?.toFixed(2) || "N/A"}</TableCell>
                        <TableCell>{record.mechanic_vendor || "N/A"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="scheduled" className="space-y-4">
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Vehicle</TableHead>
                      <TableHead>Service Type</TableHead>
                      <TableHead>Scheduled Date</TableHead>
                      <TableHead>Mileage</TableHead>
                      <TableHead>Estimated Cost</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {scheduledRecords.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">
                              {record.vehicles?.make} {record.vehicles?.model}
                            </div>
                            <div className="text-sm text-muted-foreground">{record.vehicles?.license_plate}</div>
                          </div>
                        </TableCell>
                        <TableCell>{record.service_type}</TableCell>
                        <TableCell>{new Date(record.service_date).toLocaleDateString()}</TableCell>
                        <TableCell>{record.mileage?.toLocaleString() || "N/A"} miles</TableCell>
                        <TableCell>${record.cost?.toFixed(2) || "TBD"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="in_progress" className="space-y-4">
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Vehicle</TableHead>
                      <TableHead>Service Type</TableHead>
                      <TableHead>Started</TableHead>
                      <TableHead>Vendor</TableHead>
                      <TableHead>Progress</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {inProgressRecords.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">
                              {record.vehicles?.make} {record.vehicles?.model}
                            </div>
                            <div className="text-sm text-muted-foreground">{record.vehicles?.license_plate}</div>
                          </div>
                        </TableCell>
                        <TableCell>{record.service_type}</TableCell>
                        <TableCell>{new Date(record.service_date).toLocaleDateString()}</TableCell>
                        <TableCell>{record.mechanic_vendor || "N/A"}</TableCell>
                        <TableCell>
                          <Badge className="bg-blue-100 text-blue-800">
                            <Wrench className="mr-1 h-3 w-3" />
                            In Progress
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="completed" className="space-y-4">
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Vehicle</TableHead>
                      <TableHead>Service Type</TableHead>
                      <TableHead>Completed</TableHead>
                      <TableHead>Cost</TableHead>
                      <TableHead>Parts Used</TableHead>
                      <TableHead>Vendor</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {completedRecords.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">
                              {record.vehicles?.make} {record.vehicles?.model}
                            </div>
                            <div className="text-sm text-muted-foreground">{record.vehicles?.license_plate}</div>
                          </div>
                        </TableCell>
                        <TableCell>{record.service_type}</TableCell>
                        <TableCell>{new Date(record.service_date).toLocaleDateString()}</TableCell>
                        <TableCell>${record.cost?.toFixed(2) || "N/A"}</TableCell>
                        <TableCell>{record.parts_used || "N/A"}</TableCell>
                        <TableCell>{record.mechanic_vendor || "N/A"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
