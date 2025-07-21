"use client"

import { useEffect, useState } from "react"
import { Download, BarChart3 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DatePickerWithRange } from "@/components/ui/date-range-picker"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
} from "recharts"
import { supabase, isSupabaseConfigured } from "@/lib/supabase"

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"]

export default function ReportsPage() {
  const [dateRange, setDateRange] = useState<any>({
    from: new Date(new Date().getFullYear(), new Date().getMonth() - 5, 1),
    to: new Date(),
  })
  const [reportData, setReportData] = useState({
    vehicleUtilization: [],
    maintenanceCosts: [],
    fuelConsumption: [],
    driverPerformance: [],
    vehicleStatus: [],
    monthlyTrends: [],
  })

  useEffect(() => {
    generateReports()
  }, [dateRange])

  const generateReports = async () => {
    try {
      if (!isSupabaseConfigured) {
        // Mock report data
        setReportData({
          vehicleUtilization: [
            { category: "Van", total: 1, active: 1, utilization: "100.0" },
            { category: "Truck", total: 1, active: 1, utilization: "100.0" },
            { category: "Car", total: 1, active: 0, utilization: "0.0" },
          ],
          maintenanceCosts: [
            { month: "Oct 2024", cost: 235.5, count: 2 },
            { month: "Nov 2024", cost: 180.0, count: 1 },
            { month: "Dec 2024", cost: 150.0, count: 1 },
          ],
          fuelConsumption: [
            { month: "Oct 2024", quantity: 180.5, cost: 541.5 },
            { month: "Nov 2024", quantity: 165.2, cost: 495.6 },
            { month: "Dec 2024", quantity: 97.3, cost: 291.9 },
          ],
          driverPerformance: [],
          vehicleStatus: [
            { name: "IN SERVICE", value: 2 },
            { name: "UNDER MAINTENANCE", value: 1 },
          ],
          monthlyTrends: [
            { month: "Oct 2024", quantity: 180.5, cost: 541.5 },
            { month: "Nov 2024", quantity: 165.2, cost: 495.6 },
            { month: "Dec 2024", quantity: 97.3, cost: 291.9 },
          ],
        })
        return
      }

      // Original Supabase code continues...
      const { data: vehicles } = await supabase.from("vehicles").select(`
          *,
          vehicle_categories(name)
        `)

      const vehicleStatusData = vehicles?.reduce((acc: any, vehicle) => {
        const status = vehicle.status
        acc[status] = (acc[status] || 0) + 1
        return acc
      }, {})

      const statusChartData = Object.entries(vehicleStatusData || {}).map(([status, count]) => ({
        name: status.replace("_", " ").toUpperCase(),
        value: count,
      }))

      // Maintenance costs by month
      const { data: maintenanceRecords } = await supabase
        .from("maintenance_records")
        .select("*")
        .gte("service_date", dateRange.from?.toISOString().split("T")[0])
        .lte("service_date", dateRange.to?.toISOString().split("T")[0])

      const maintenanceByMonth = maintenanceRecords?.reduce((acc: any, record) => {
        const month = new Date(record.service_date).toLocaleDateString("en-US", { month: "short", year: "numeric" })
        if (!acc[month]) {
          acc[month] = { month, cost: 0, count: 0 }
        }
        acc[month].cost += record.cost || 0
        acc[month].count += 1
        return acc
      }, {})

      const maintenanceCostData = Object.values(maintenanceByMonth || {})

      // Fuel consumption trends
      const { data: fuelRecords } = await supabase
        .from("fuel_records")
        .select("*")
        .gte("fuel_date", dateRange.from?.toISOString().split("T")[0])
        .lte("fuel_date", dateRange.to?.toISOString().split("T")[0])

      const fuelByMonth = fuelRecords?.reduce((acc: any, record) => {
        const month = new Date(record.fuel_date).toLocaleDateString("en-US", { month: "short", year: "numeric" })
        if (!acc[month]) {
          acc[month] = { month, quantity: 0, cost: 0 }
        }
        acc[month].quantity += record.quantity
        acc[month].cost += record.cost
        return acc
      }, {})

      const fuelConsumptionData = Object.values(fuelByMonth || {})

      // Vehicle utilization by category
      const utilizationData = vehicles?.reduce((acc: any, vehicle) => {
        const category = vehicle.vehicle_categories?.name || "Unknown"
        if (!acc[category]) {
          acc[category] = { category, total: 0, active: 0 }
        }
        acc[category].total += 1
        if (vehicle.status === "in_service") {
          acc[category].active += 1
        }
        return acc
      }, {})

      const vehicleUtilizationData = Object.values(utilizationData || {}).map((item: any) => ({
        ...item,
        utilization: ((item.active / item.total) * 100).toFixed(1),
      }))

      setReportData({
        vehicleUtilization: vehicleUtilizationData,
        maintenanceCosts: maintenanceCostData,
        fuelConsumption: fuelConsumptionData,
        driverPerformance: [], // Placeholder for driver performance data
        vehicleStatus: statusChartData,
        monthlyTrends: fuelConsumptionData,
      })
    } catch (error) {
      console.error("Error generating reports:", error)
    }
  }

  const exportReport = (reportType: string) => {
    // In a real application, this would generate and download a PDF or Excel file
    console.log(`Exporting ${reportType} report...`)
    alert(`${reportType} report export functionality would be implemented here.`)
  }

  return (
    <div className="container mx-auto px-4 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Reports & Analytics</h1>
        <div className="flex items-center space-x-4">
          <DatePickerWithRange date={dateRange} onDateChange={setDateRange} />
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export All
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="vehicles">Vehicles</TabsTrigger>
          <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
          <TabsTrigger value="fuel">Fuel</TabsTrigger>
          <TabsTrigger value="drivers">Drivers</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Fleet Status Distribution</CardTitle>
                <CardDescription>Current status of all vehicles</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsPieChart>
                    <Pie
                      data={reportData.vehicleStatus}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {reportData.vehicleStatus.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Monthly Trends</CardTitle>
                <CardDescription>Fuel consumption and costs over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={reportData.monthlyTrends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="quantity" stroke="#8884d8" name="Fuel (gal)" />
                    <Line type="monotone" dataKey="cost" stroke="#82ca9d" name="Cost ($)" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="vehicles" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Vehicle Utilization by Category</CardTitle>
                  <CardDescription>Active vs total vehicles by type</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={() => exportReport("Vehicle Utilization")}>
                  <Download className="mr-2 h-4 w-4" />
                  Export
                </Button>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={reportData.vehicleUtilization}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="category" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="total" fill="#8884d8" name="Total" />
                    <Bar dataKey="active" fill="#82ca9d" name="Active" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Vehicle Performance Metrics</CardTitle>
                <CardDescription>Key performance indicators</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {reportData.vehicleUtilization.map((item: any, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{item.category}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.active} of {item.total} vehicles active
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold">{item.utilization}%</p>
                        <p className="text-sm text-muted-foreground">Utilization</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="maintenance" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Maintenance Costs Over Time</CardTitle>
                <CardDescription>Monthly maintenance expenses and service counts</CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={() => exportReport("Maintenance Costs")}>
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={reportData.maintenanceCosts}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="cost" fill="#8884d8" name="Cost ($)" />
                  <Bar dataKey="count" fill="#82ca9d" name="Service Count" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="fuel" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Fuel Consumption Analysis</CardTitle>
                <CardDescription>Monthly fuel usage and cost trends</CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={() => exportReport("Fuel Analysis")}>
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={reportData.fuelConsumption}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="quantity" stroke="#8884d8" name="Quantity (gal)" strokeWidth={2} />
                  <Line type="monotone" dataKey="cost" stroke="#82ca9d" name="Cost ($)" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="drivers" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Driver Performance Dashboard</CardTitle>
                <CardDescription>Coming soon - Driver performance metrics and analytics</CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={() => exportReport("Driver Performance")}>
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <BarChart3 className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">Driver Analytics Coming Soon</h3>
                <p className="mt-2 text-muted-foreground">
                  This section will include driver performance metrics, fuel efficiency ratings, safety scores, and
                  route optimization data.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
