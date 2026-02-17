import { employees, departmentsList, assets } from "@/lib/data"
import { EmployeesView } from "@/components/employees/employees-view"

export default function EmployeesPage() {
  // Compute asset counts per employee
  const employeesWithStats = employees.map((emp) => {
    const empAssets = assets.filter((a) => a.assignedTo?.id === emp.id)
    return {
      ...emp,
      assetCount: empAssets.length,
      totalAssetValue: empAssets.reduce((sum, a) => sum + a.purchasePrice, 0),
    }
  })

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Employees</h2>
        <p className="text-sm text-muted-foreground">Manage employees and their assigned assets.</p>
      </div>
      <EmployeesView employees={employeesWithStats} departments={departmentsList} />
    </div>
  )
}
