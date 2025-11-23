import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { UserPlus, Upload, Trash2 } from "lucide-react";
import { clientsApi, ClientOut } from "@/services/api";
import { toast } from "sonner";

export default function Clients() {
  const [clients, setClients] = useState<ClientOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [enrollDialogOpen, setEnrollDialogOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<string | null>(null);

  // Form states
  const [newClient, setNewClient] = useState({
    id: "",
    name: "",
    email: "",
    area: "",
  });
  const [enrollFile, setEnrollFile] = useState<File | null>(null);

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      setLoading(true);
      const data = await clientsApi.list();
      setClients(data);
    } catch (error) {
      console.error("Failed to fetch clients:", error);
      toast.error("Failed to load clients");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await clientsApi.create({
        id: newClient.id,
        name: newClient.name,
        meta: { email: newClient.email, area: newClient.area },
      });
      toast.success("Client created successfully");
      setCreateDialogOpen(false);
      setNewClient({ id: "", name: "", email: "", area: "" });
      fetchClients();
    } catch (error) {
      console.error("Failed to create client:", error);
      toast.error("Failed to create client");
    }
  };

  const handleEnrollFace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClient || !enrollFile) return;

    try {
      await clientsApi.enrollFaceImage(selectedClient, enrollFile);
      toast.success("Face enrolled successfully");
      setEnrollDialogOpen(false);
      setEnrollFile(null);
      setSelectedClient(null);
    } catch (error) {
      console.error("Failed to enroll face:", error);
      toast.error("Failed to enroll face");
    }
  };

  const handleDeleteClient = async (clientId: string) => {
    if (!confirm("Are you sure you want to delete this client?")) return;

    try {
      await clientsApi.delete(clientId);
      toast.success("Client deleted");
      fetchClients();
    } catch (error) {
      console.error("Failed to delete client:", error);
      toast.error("Failed to delete client");
    }
  };

  return (
    <div className="p-6 pb-24 md:pb-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold mb-2">Clients</h1>
          <p className="text-muted-foreground">Manage enrolled clients and enrollment</p>
        </div>

        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <UserPlus className="h-4 w-4" />
              Add Client
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Client</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateClient} className="space-y-4">
              <div>
                <Label htmlFor="clientId">Client ID *</Label>
                <Input
                  id="clientId"
                  value={newClient.id}
                  onChange={(e) =>
                    setNewClient({ ...newClient, id: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={newClient.name}
                  onChange={(e) =>
                    setNewClient({ ...newClient, name: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={newClient.email}
                  onChange={(e) =>
                    setNewClient({ ...newClient, email: e.target.value })
                  }
                />
              </div>
              <div>
                <Label htmlFor="area">Area/Department</Label>
                <Input
                  id="area"
                  value={newClient.area}
                  onChange={(e) =>
                    setNewClient({ ...newClient, area: e.target.value })
                  }
                />
              </div>
              <Button type="submit" className="w-full">
                Create Client
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading">All Clients</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-muted animate-pulse rounded" />
              ))}
            </div>
          ) : clients.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>No clients enrolled yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {clients.map((client) => (
                <div
                  key={client.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-secondary transition-smooth"
                >
                  <div>
                    <h3 className="font-medium">{client.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      ID: {client.id}
                      {client.meta?.area && ` • ${client.meta.area}`}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Dialog
                      open={enrollDialogOpen && selectedClient === client.id}
                      onOpenChange={(open) => {
                        setEnrollDialogOpen(open);
                        if (open) setSelectedClient(client.id);
                        else setSelectedClient(null);
                      }}
                    >
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" className="gap-2">
                          <Upload className="h-4 w-4" />
                          Enroll Face
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Enroll Face for {client.name}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleEnrollFace} className="space-y-4">
                          <div>
                            <Label htmlFor="faceImage">Upload Face Image</Label>
                            <Input
                              id="faceImage"
                              type="file"
                              accept="image/*"
                              onChange={(e) =>
                                setEnrollFile(e.target.files?.[0] || null)
                              }
                              required
                            />
                          </div>
                          <Button type="submit" className="w-full">
                            Enroll Face
                          </Button>
                        </form>
                      </DialogContent>
                    </Dialog>

                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteClient(client.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
