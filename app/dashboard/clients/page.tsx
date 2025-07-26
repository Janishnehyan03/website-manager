"use client";

import { CreateClientDialog } from "@/app/components/clients/create-client-dialog";
import { EditClientDialog } from "@/app/components/clients/edit-client-dialog"; // Add this import
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { Input } from "@/app/components/ui/input";
import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import {
  Building,
  Edit,
  Eye,
  Mail,
  MapPin,
  Phone,
  Plus,
  Search,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

async function getClients(search?: string) {
  const params = new URLSearchParams();
  if (search) params.append("search", search);

  const response = await fetch(`/api/clients?${params.toString()}`);
  if (!response.ok) throw new Error("Failed to fetch clients");
  return response.json();
}

export default function ClientsPage() {
  const [search, setSearch] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  
  // Add these new state variables for edit functionality
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<any>(null);

  const { data: clients, isLoading } = useQuery({
    queryKey: ["clients", search],
    queryFn: () => getClients(search),
  });

  // Add this function to handle edit
  const handleEditClient = (client: any) => {
    setSelectedClient(client);
    setIsEditDialogOpen(true);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
        <div>
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
            Clients
          </h1>
          <p className="text-gray-700 text-lg font-medium">
            Manage your client relationships
          </p>
        </div>
        <Button
          onClick={() => setIsCreateDialogOpen(true)}
          className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg font-bold hover:from-blue-600 hover:to-indigo-600"
          size="lg"
        >
          <Plus className="mr-2 h-5 w-5" />
          New Client
        </Button>
      </div>

      {/* Search */}
      <Card className="rounded-2xl shadow border-0 bg-white/80 backdrop-blur">
        <CardContent className="p-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            <Input
              placeholder="Search clients..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 bg-gray-50 border-none rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-400 transition-all shadow-sm"
            />
          </div>
        </CardContent>
      </Card>

      {/* Clients Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {[...Array(6)].map((_, i) => (
            <Card
              key={i}
              className="animate-pulse rounded-2xl border-0 shadow bg-white/60 backdrop-blur"
            >
              <CardHeader>
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="h-4 bg-gray-200 rounded"></div>
                  <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : clients?.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {clients.map((client: any) => (
            <Card
              key={client.id}
              className="hover:shadow-2xl transition-shadow rounded-2xl border-0 bg-white/80 backdrop-blur group"
            >
              <CardHeader className="pb-3 pt-6 px-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-xl font-bold line-clamp-1 text-gray-900 group-hover:text-blue-700 transition">
                      {client.name}
                    </CardTitle>
                    {client.company && (
                      <p className="text-sm text-gray-500 flex items-center mt-1">
                        <Building className="w-4 h-4 mr-1" />
                        {client.company}
                      </p>
                    )}
                  </div>
                  <Badge className="bg-gradient-to-r from-indigo-100 to-blue-100 text-blue-900 font-semibold px-3 py-1 text-xs shadow">
                    {client._count?.projects || 0} projects
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4 px-6 pb-6">
                <div className="space-y-2">
                  <div className="flex items-center text-sm text-gray-600">
                    <Mail className="w-4 h-4 mr-2" />
                    <a
                      href={`mailto:${client.email}`}
                      className="hover:text-blue-600 underline underline-offset-2"
                    >
                      {client.email}
                    </a>
                  </div>

                  {client.phone && (
                    <div className="flex items-center text-sm text-gray-600">
                      <Phone className="w-4 h-4 mr-2" />
                      <a
                        href={`tel:${client.phone}`}
                        className="hover:text-blue-600 underline underline-offset-2"
                      >
                        {client.phone}
                      </a>
                    </div>
                  )}

                  {client.address && (
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPin className="w-4 h-4 mr-2" />
                      <span className="line-clamp-1">{client.address}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-xs text-gray-400">
                    Added{" "}
                    {formatDistanceToNow(new Date(client.createdAt), {
                      addSuffix: true,
                    })}
                  </div>

                  <div className="flex space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      asChild
                      className="hover:bg-blue-50 transition-colors"
                    >
                      <Link href={`/dashboard/clients/${client.id}`}>
                        <Eye className="w-4 h-4" />
                      </Link>
                    </Button>
                    
                    {/* Update the edit button to handle click */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="hover:bg-blue-50 transition-colors"
                      onClick={() => handleEditClient(client)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="rounded-2xl border-0 shadow bg-white/80 backdrop-blur">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="text-center">
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                No clients found
              </h3>
              <p className="text-gray-500 mb-5">
                Get started by adding your first client
              </p>
              <Button
                onClick={() => setIsCreateDialogOpen(true)}
                className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-bold shadow hover:from-blue-600 hover:to-indigo-600"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Client
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Dialogs */}
      <CreateClientDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
      />
      
      {/* Add the edit dialog */}
      <EditClientDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        client={selectedClient}
      />
    </div>
  );
}
