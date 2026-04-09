import { useState } from "react";
import { Users, Shield, Plus, Trash2, Key } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

interface UserRole {
  id: string;
  user_id: string;
  role: "admin" | "moderator" | "user";
  profile?: { full_name: string | null; phone: string | null } | null;
  email?: string;
}

const UserManagement = () => {
  const queryClient = useQueryClient();
  const [addDialog, setAddDialog] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState<"admin" | "moderator" | "user">("user");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const { data: users = [], isLoading } = useQuery({
    queryKey: ["admin_users_roles"],
    queryFn: async () => {
      const { data: roles, error } = await supabase.from("user_roles").select("*");
      if (error) throw error;

      // Get profiles for each user
      const enriched = await Promise.all(
        (roles || []).map(async (r) => {
          const { data: profile } = await supabase
            .from("profiles")
            .select("full_name, phone")
            .eq("user_id", r.user_id)
            .single();
          return { ...r, profile };
        })
      );
      return enriched as UserRole[];
    },
  });

  const handleAddUser = async () => {
    if (!newEmail) { toast.error("Email is required"); return; }
    setLoading(true);
    try {
      // Create user via edge function or just add role to existing user
      // For security, we create user via admin edge function
      const { data, error } = await supabase.functions.invoke("admin-create-user", {
        body: { email: newEmail, password: newPassword || undefined, role: newRole },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      toast.success(`User ${newEmail} added with role: ${newRole}`);
      queryClient.invalidateQueries({ queryKey: ["admin_users_roles"] });
      setAddDialog(false);
      setNewEmail("");
      setNewPassword("");
    } catch (err: any) {
      toast.error(err.message || "Failed to add user");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRole = async (userId: string, role: string) => {
    try {
      const { error } = await supabase
        .from("user_roles")
        .update({ role: role as any })
        .eq("user_id", userId);
      if (error) throw error;
      toast.success("Role updated");
      queryClient.invalidateQueries({ queryKey: ["admin_users_roles"] });
    } catch (err: any) {
      toast.error(err.message || "Failed to update role");
    }
  };

  const handleDeleteRole = async (userId: string) => {
    if (!confirm("Remove this user's role?")) return;
    try {
      const { error } = await supabase.from("user_roles").delete().eq("user_id", userId);
      if (error) throw error;
      toast.success("User role removed");
      queryClient.invalidateQueries({ queryKey: ["admin_users_roles"] });
    } catch (err: any) {
      toast.error(err.message || "Failed to remove");
    }
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2"><Users className="h-5 w-5" /> User & Role Management</h2>
          <p className="text-sm text-muted-foreground">Manage admin users, moderators, and their access</p>
        </div>
        <Button onClick={() => setAddDialog(true)}><Plus className="h-4 w-4 mr-1" /> Add User</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading users...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-mono text-xs max-w-[150px] truncate">{u.user_id}</TableCell>
                    <TableCell className="text-sm">{u.profile?.full_name || "—"}</TableCell>
                    <TableCell>
                      <Select value={u.role} onValueChange={(v) => handleUpdateRole(u.user_id, v)}>
                        <SelectTrigger className="h-8 w-32">
                          <Badge variant={u.role === "admin" ? "default" : "secondary"} className="text-[10px]">
                            {u.role}
                          </Badge>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="moderator">Moderator</SelectItem>
                          <SelectItem value="user">User</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDeleteRole(u.user_id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {users.length === 0 && (
                  <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground py-8">No users with roles yet</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={addDialog} onOpenChange={setAddDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add New User Role</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <div><Label>Email Address</Label><Input value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="user@example.com" /></div>
            <div><Label>Password (optional - for new users)</Label><Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Leave empty if user exists" /></div>
            <div>
              <Label>Role</Label>
              <Select value={newRole} onValueChange={(v) => setNewRole(v as any)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="moderator">Moderator</SelectItem>
                  <SelectItem value="user">User</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button className="w-full" onClick={handleAddUser} disabled={loading}>
              {loading ? "Adding..." : "Add User"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default UserManagement;
