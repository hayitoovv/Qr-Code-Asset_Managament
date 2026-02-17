import { getDepartmentStats } from "@/lib/data"
import { DepartmentsView } from "@/components/departments/departments-view"

export default function DepartmentsPage() {
  const departments = getDepartmentStats()

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Departments</h2>
        <p className="text-sm text-muted-foreground">Manage organizational departments and their teams.</p>
      </div>
      <DepartmentsView departments={departments} />
    </div>
  )
}
