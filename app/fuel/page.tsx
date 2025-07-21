"use client"

import { useEffect, useState } from "react"
import { Plus, TrendingUp, FuelIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { supabase, isSupabaseConfigured } from "@/lib/supabase"
import type { FuelRecord, Vehicle, Driver } from "@/lib/types"

export default function FuelPage() {
  const [fuelRecords, setFuelRecords] = useState<FuelRecord[]>([])
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [fuelEfficiencyData, setFuelEfficiencyData] = useState<any[]>([])
  const [newRecord, setNewRecord] = useState({
    vehicle_id: "",
    driver_id: "",
    fuel_date: "",
    quantity: 0,
    cost: 0,
    odometer_reading: 0,
    fuel_type: "gasoline",
    station_name: "",
  })

  useEffect(() => {
    fetchFuelRecords()
    fetchVehicles()
    fetchDrivers()
    calculateFuelEfficiency()
  }, [])

  const fetchFuelRecords = async () => {
    try {
      if (!isSupabaseConfigured) {
        setFuelRecords([
          {
            id: "1",
            vehicle_id: "1",
            driver_id: "1",
            fuel_date: "2024-12-15",
            quantity: 45.2,
            cost: 135.6,
            odometer_reading: 44800,
            fuel_type: "gasoline",
            station_name: "Shell Station",
            created_at: "2024-12-15T00:00:00Z",
            vehicles: { make: "Ford", model: "Transit", license_plate: "ABC-123" },
            drivers: { users: { full_name: "Mike Driver" } },
          },
          {
            id: "2",
            vehicle_id: "2",
            driver_id: "2",
            fuel_date: "2024-12-18",
            quantity: 52.1,
            cost: 156.3,
            odometer_reading: 61800,
            fuel_type: "diesel",
            station_name: "Exxon Station",
            created_at: "2024-12-18T00:00:00Z",
            vehicles: { make: "Chevrolet", model: "Silverado", license_plate: "DEF-456" },
            drivers: { users: { full_name: "Lisa Transport" } },
          },
        ])
        return
      }

      // Original Supabase code continues...
      const { data, error } = await supabase
        .from("fuel_records")
        .select(`
          *,
          vehicles (
            make,
            model,
            license_plate
          ),
          drivers (
            users (
              full_name
            )
          )
        `)
        .order("fuel_date", { ascending: false })

      if (error) throw error
      setFuelRecords(data || [])
    } catch (error) {
      console.error("Error fetching fuel records:", error)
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

  const fetchDrivers = async () => {
    try {
      const { data, error } = await supabase
        .from("drivers")
        .select(`
          *,
          users (
            full_name
          )
        `)
        .order("users(full_name)")

      if (error) throw error
      setDrivers(data || [])
    } catch (error) {
      console.error("Error fetching drivers:", error)
    }
  }

  const calculateFuelEfficiency = async () => {
    try {
      const { data, error } = await supabase
        .from("fuel_records")
        .select(`
          *,
          vehicles (make, model, license_plate)
        `)
        .order("fuel_date", { ascending: true })

      if (error) throw error

      // Group by vehicle and calculate efficiency
      const vehicleData: { [key: string]: any[] } = {}
      data?.forEach((record) => {
        const vehicleKey = record.vehicles?.license_plate || "Unknown"
        if (!vehicleData[vehicleKey]) {
          vehicleData[vehicleKey] = []
        }
        vehicleData[vehicleKey].push(record)
      })

      const efficiencyData = Object.entries(vehicleData)
        .map(([vehicle, records]) => {
          if (records.length < 2) return null

          const sortedRecords = records.sort(
            (a, b) => new Date(a.fuel_date).getTime() - new Date(b.fuel_date).getTime(),
          )
          const latestRecord = sortedRecords[sortedRecords.length - 1]
          const previousRecord = sortedRecords[sortedRecords.length - 2]

          const milesDriven = latestRecord.odometer_reading - previousRecord.odometer_reading
          const fuelUsed = latestRecord.quantity
          const efficiency = milesDriven / fuelUsed

          return {
            vehicle,
            efficiency: efficiency.toFixed(2),
            milesDriven,
            fuelUsed: fuelUsed.toFixed(2),
            lastFillup: latestRecord.fuel_date,
          }
        })
        .filter(Boolean)

      setFuelEfficiencyData(efficiencyData)
    } catch (error) {
      console.error("Error calculating fuel efficiency:", error)
    }
  }

  const handleAddRecord = async () => {
    try {
      const { error } = await supabase.from("fuel_records").insert([newRecord])

      if (error) throw error

      setIsAddDialogOpen(false)
      setNewRecord({
        vehicle_id: "",
        driver_id: "",
        fuel_date: "",
        quantity: 0,
        cost: 0,
        odometer_reading: 0,
        fuel_type: "gasoline",
        station_name: "",
      })
      fetchFuelRecords()
      calculateFuelEfficiency()
    } catch (error) {
      console.error("Error adding fuel record:", error)
    }
  }

  const totalFuelCost = fuelRecords.reduce((sum, record) => sum + record.cost, 0)
  const totalFuelQuantity = fuelRecords.reduce((sum, record) => sum + record.quantity, 0)
  const averageFuelPrice = totalFuelQuantity > 0 ? totalFuelCost / totalFuelQuantity : 0

  // Monthly fuel data for chart
  const monthlyData = fuelRecords.reduce((acc: any, record) => {
    const month = new Date(record.fuel_date).toLocaleDateString("en-US", { month: "short", year: "numeric" })
    if (!acc[month]) {
      acc[month] = { month, quantity: 0, cost: 0 }
    }
    acc[month].quantity += record.quantity
    acc[month].cost += record.cost
    return acc
  }, {})

  const chartData = Object.values(monthlyData).slice(-6) // Last 6 months

  return (
    <div className="container mx-auto px-4 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Fuel Management</h1>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Fuel Record
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Add Fuel Record</DialogTitle>
              <DialogDescription>Record a new fuel purchase for a vehicle.</DialogDescription>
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
                  <Label htmlFor="driver">Driver</Label>
                  <Select
                    value={newRecord.driver_id}
                    onValueChange={(value) => setNewRecord({ ...newRecord, driver_id: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select driver" />
                    </SelectTrigger>
                    <SelectContent>
                      {drivers.map((driver) => (
                        <SelectItem key={driver.id} value={driver.id}>
                          {driver.users?.full_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fuel_date">Fuel Date</Label>
                  <Input
                    id="fuel_date"
                    type="date"
                    value={newRecord.fuel_date}
                    onChange={(e) => setNewRecord({ ...newRecord, fuel_date: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fuel_type">Fuel Type</Label>
                  <Select
                    value={newRecord.fuel_type}
                    onValueChange={(value) => setNewRecord({ ...newRecord, fuel_type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gasoline">Gasoline</SelectItem>
                      <SelectItem value="diesel">Diesel</SelectItem>
                      <SelectItem value="electric">Electric</SelectItem>
                      <SelectItem value="hybrid">Hybrid</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantity (Gallons)</Label>
                  <Input
                    id="quantity"
                    type="number"
                    step="0.01"
                    value={newRecord.quantity}
                    onChange={(e) => setNewRecord({ ...newRecord, quantity: Number.parseFloat(e.target.value) })}
                  />
                </div>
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
                  <Label htmlFor="odometer_reading">Odometer Reading</Label>
                  <Input
                    id="odometer_reading"
                    type="number"
                    value={newRecord.odometer_reading}
                    onChange={(e) => setNewRecord({ ...newRecord, odometer_reading: Number.parseInt(e.target.value) })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="station_name">Gas Station</Label>
                <Input
                  id="station_name"
                  value={newRecord.station_name}
                  onChange={(e) => setNewRecord({ ...newRecord, station_name: e.target.value })}
                  placeholder="Station name or location"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" onClick={handleAddRecord}>
                Add Fuel Record
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Fuel Cost</CardTitle>
            <FuelIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalFuelCost.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">All time spending</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Fuel Quantity</CardTitle>
            <FuelIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalFuelQuantity.toFixed(1)} gal</div>
            <p className="text-xs text-muted-foreground">Total consumed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Price</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${averageFuelPrice.toFixed(2)}/gal</div>
            <p className="text-xs text-muted-foreground">Per gallon average</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fleet Efficiency</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {fuelEfficiencyData.length > 0
                ? (
                    fuelEfficiencyData.reduce((sum, item) => sum + Number.parseFloat(item.efficiency), 0) /
                    fuelEfficiencyData.length
                  ).toFixed(1)
                : "0"}{" "}
              MPG
            </div>
            <p className="text-xs text-muted-foreground">Average across fleet</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Fuel Consumption Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Fuel Consumption</CardTitle>
            <CardDescription>Fuel usage and costs over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="quantity" stroke="#8884d8" name="Quantity (gal)" />
                <Line type="monotone" dataKey="cost" stroke="#82ca9d" name="Cost ($)" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Fuel Efficiency */}
        <Card>
          <CardHeader>
            <CardTitle>Vehicle Fuel Efficiency</CardTitle>
            <CardDescription>Miles per gallon by vehicle</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {fuelEfficiencyData.slice(0, 5).map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{item.vehicle}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.milesDriven} miles, {item.fuelUsed} gal
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{item.efficiency} MPG</p>
                    <Badge variant={Number.parseFloat(item.efficiency) > 20 ? "default" : "secondary"}>
                      {Number.parseFloat(item.efficiency) > 20 ? "Good" : "Poor"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Fuel Records Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Fuel Records</CardTitle>
          <CardDescription>Latest fuel purchases and fill-ups</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Vehicle</TableHead>
                  <TableHead>Driver</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Cost</TableHead>
                  <TableHead>Price/Gal</TableHead>
                  <TableHead>Odometer</TableHead>
                  <TableHead>Station</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {fuelRecords.slice(0, 10).map((record) => (
                  <TableRow key={record.id}>
                    <TableCell>{new Date(record.fuel_date).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {record.vehicles?.make} {record.vehicles?.model}
                        </div>
                        <div className="text-sm text-muted-foreground">{record.vehicles?.license_plate}</div>
                      </div>
                    </TableCell>
                    <TableCell>{record.drivers?.users?.full_name || "N/A"}</TableCell>
                    <TableCell>{record.quantity.toFixed(2)} gal</TableCell>
                    <TableCell>${record.cost.toFixed(2)}</TableCell>
                    <TableCell>${(record.cost / record.quantity).toFixed(2)}</TableCell>
                    <TableCell>{record.odometer_reading.toLocaleString()} mi</TableCell>
                    <TableCell>{record.station_name || "N/A"}</TableCell>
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
