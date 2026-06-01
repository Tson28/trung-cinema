import { useState, useEffect } from 'react'
import { Search, Shield, UserX } from 'lucide-react'
import adminService from '../../services/admin.service'
import toast from 'react-hot-toast'

export default function AdminUsersPage() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => { fetchUsers() }, [page, search])

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const res = await adminService.getAllUsers({ page, limit: 20, search })
      if (res.data?.success) {
        setUsers(res.data.data.users)
        setTotalPages(res.data.data.pagination?.totalPages || 1)
      }
    } catch {}
    setLoading(false)
  }

  const updateUser = async (id, role) => {
    try {
      const res = await adminService.updateUser(id, { role })
      if (res.data?.success) {
        toast.success('Cập nhật thành công')
        fetchUsers()
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Lỗi')
    }
  }

  const deactivateUser = async (id) => {
    if (!confirm('Vô hiệu hóa người dùng này?')) return
    try {
      const res = await adminService.deleteUser(id)
      if (res.data?.success) {
        toast.success('Đã vô hiệu hóa')
        fetchUsers()
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Lỗi')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-white">Quản lý Người dùng</h2>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-400" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} placeholder="Tìm người dùng..." className="input-field pl-10 w-64" />
        </div>
      </div>

      <div className="glass rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-primary-800/50">
            <tr className="text-left text-white/40">
              <th className="px-4 py-3 font-medium">Người dùng</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Điện thoại</th>
              <th className="px-4 py-3 font-medium">Vai trò</th>
              <th className="px-4 py-3 font-medium">Ngày tạo</th>
              <th className="px-4 py-3 font-medium text-right">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u, i) => (
              <tr key={u._id || i} className="border-t border-white/5 hover:bg-white/5">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-cinema-red rounded-full flex items-center justify-center text-sm font-bold text-white">
                      {u.name?.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-medium text-white">{u.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-white/70">{u.email}</td>
                <td className="px-4 py-3 text-white/70">{u.phone || '—'}</td>
                <td className="px-4 py-3">
                  {u.role === 'admin' ? (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold bg-cinema-red/10 text-cinema-red">
                      <Shield className="w-3 h-3" /> Admin
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded text-xs font-bold bg-primary-700/50 text-white/60">User</span>
                  )}
                </td>
                <td className="px-4 py-3 text-white/50 text-xs">
                  {new Date(u.createdAt).toLocaleDateString('vi-VN')}
                </td>
                <td className="px-4 py-3 text-right">
                  {u.role !== 'admin' && (
                    <button
                      onClick={() => updateUser(u._id, 'admin')}
                      className="px-2 py-1 rounded text-xs border border-cinema-red/30 text-cinema-red hover:bg-cinema-red/10 mr-1"
                    >
                      Nâng cấp
                    </button>
                  )}
                  <button
                    onClick={() => deactivateUser(u._id)}
                    className="px-2 py-1 rounded text-xs border border-red-500/30 text-red-400 hover:bg-red-500/10"
                  >
                    <UserX className="w-3 h-3 inline" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="btn-secondary px-4 py-2 text-sm disabled:opacity-50">Trước</button>
          <span className="text-white/50 text-sm">{page} / {totalPages}</span>
          <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="btn-secondary px-4 py-2 text-sm disabled:opacity-50">Sau</button>
        </div>
      )}
    </div>
  )
}
