"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Car, Wrench, Fuel, Users, AlertTriangle, CheckCircle, Clock, TrendingUp } from "lucide-react"
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { supabase, isSupabaseConfigured } from "@/lib/supabase"
import { ConfigNotice } from "@/components/config-notice"

const fuelData = [
  { month: "Jan", consumption: 2400, cost: 7200 },
  { month: "Feb", consumption: 2100, cost: 6300 },
  { month: "Mar", consumption: 2800, cost: 8400 },
  { month: "Apr", consumption: 2600, cost: 7800 },
  { month: "May", consumption: 2900, cost: 8700 },
  { month: "Jun", consumption: 3200, cost: 9600 },
]

const maintenanceData = [
  { name: "Oil Change", value: 35, color: "#0088FE" },
  { name: "Tire Service", value: 25, color: "#00C49F" },
  { name: "Brake Service", value: 20, color: "#FFBB28" },
  { name: "Engine Repair", value: 15, color: "#FF8042" },
  { name: "Other", value: 5, color: "#8884D8" },
]

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalVehicles: 0,
    activeVehicles: 0,
    underMaintenance: 0,
    totalDrivers: 0,
    pendingMaintenance: 0,
    fuelCostThisMonth: 0,
  })

  const [recentActivity, setRecentActivity] = useState<any[]>([])

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      // If Supabase is not configured, use mock data
      if (!isSupabaseConfigured) {
        setStats({
          totalVehicles: 4,
          activeVehicles: 3,
          underMaintenance: 1,
          totalDrivers: 2,
          pendingMaintenance: 3,
          fuelCostThisMonth: 450.75,
        })

        setRecentActivity([
          {
            id: "1",
            service_type: "Oil Change",
            status: "completed",
            vehicles: { make: "Ford", model: "Transit", license_plate: "ABC-123" },
          },
          {
            id: "2",
            service_type: "Brake Service",
            status: "in_progress",
            vehicles: { make: "Chevrolet", model: "Silverado", license_plate: "DEF-456" },
          },
        ])
        return
      }

      // Original Supabase code continues here...
      const { data: vehicles } = await supabase.from("vehicles").select("status")

      // Fetch driver count
      const { data: drivers } = await supabase.from("drivers").select("id")

      // Fetch pending maintenance
      const { data: maintenance } = await supabase.from("maintenance_schedules").select("*").eq("is_active", true)

      // Fetch recent fuel records for this month
      const currentMonth = new Date().toISOString().slice(0, 7)
      const { data: fuelRecords } = await supabase
        .from("fuel_records")
        .select("cost")
        .gte("fuel_date", `${currentMonth}-01`)

      // Fetch recent activity
      const { data: recentMaintenance } = await supabase
        .from("maintenance_records")
        .select(`
          *,
          vehicles (make, model, license_plate)
        `)
        .order("created_at", { ascending: false })
        .limit(5)

      if (vehicles) {
        const activeCount = vehicles.filter((v) => v.status === "in_service").length
        const maintenanceCount = vehicles.filter((v) => v.status === "under_maintenance").length

        setStats((prev) => ({
          ...prev,
          totalVehicles: vehicles.length,
          activeVehicles: activeCount,
          underMaintenance: maintenanceCount,
        }))
      }

      if (drivers) {
        setStats((prev) => ({ ...prev, totalDrivers: drivers.length }))
      }

      if (maintenance) {
        setStats((prev) => ({ ...prev, pendingMaintenance: maintenance.length }))
      }

      if (fuelRecords) {
        const totalCost = fuelRecords.reduce((sum, record) => sum + (record.cost || 0), 0)
        setStats((prev) => ({ ...prev, fuelCostThisMonth: totalCost }))
      }

      if (recentMaintenance) {
        setRecentActivity(recentMaintenance)
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error)
      // Fallback to mock data on error
      setStats({
        totalVehicles: 4,
        activeVehicles: 3,
        underMaintenance: 1,
        totalDrivers: 2,
        pendingMaintenance: 3,
        fuelCostThisMonth: 450.75,
      })
    }
  }

  return (
    <div className="container mx-auto px-4 space-y-6">
      <ConfigNotice />
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <Button>Generate Report</Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Vehicles</CardTitle>
            <Car className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalVehicles}</div>
            <p className="text-xs text-muted-foreground">
              {stats.activeVehicles} active, {stats.underMaintenance} in maintenance
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Drivers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalDrivers}</div>
            <p className="text-xs text-muted-foreground">Licensed and assigned</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Maintenance</CardTitle>
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingMaintenance}</div>
            <p className="text-xs text-muted-foreground">Scheduled services</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fuel Cost (Month)</CardTitle>
            <Fuel className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.fuelCostThisMonth.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Current month spending</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Fuel Consumption Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Fuel Consumption Trends</CardTitle>
            <CardDescription>Monthly fuel usage and costs</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={fuelData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="consumption" stroke="#8884d8" name="Consumption (L)" />
                <Line type="monotone" dataKey="cost" stroke="#82ca9d" name="Cost ($)" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Maintenance Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Maintenance Distribution</CardTitle>
            <CardDescription>Types of maintenance performed</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={maintenanceData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {maintenanceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Maintenance Activity</CardTitle>
            <CardDescription>Latest maintenance records</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    {activity.status === "completed" ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : (
                      <Clock className="h-5 w-5 text-yellow-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{activity.service_type}</p>
                    <p className="text-sm text-gray-500">
                      {activity.vehicles?.make} {activity.vehicles?.model} ({activity.vehicles?.license_plate})
                    </p>
                  </div>
                  <div className="flex-shrink-0">
                    <Badge variant={activity.status === "completed" ? "default" : "secondary"}>{activity.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Alerts */}
        <Card>
          <CardHeader>
            <CardTitle>System Alerts</CardTitle>
            <CardDescription>Important notifications and reminders</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Overdue Maintenance</p>
                  <p className="text-sm text-gray-500">Vehicle ABC-123 is 200 miles overdue for oil change</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <AlertTriangle className="h-5 w-5 text-yellow-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Document Expiring</p>
                  <p className="text-sm text-gray-500">Insurance for DEF-456 expires in 15 days</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <TrendingUp className="h-5 w-5 text-blue-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Fuel Efficiency Alert</p>
                  <p className="text-sm text-gray-500">GHI-789 showing 15% decrease in fuel efficiency</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
