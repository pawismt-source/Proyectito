import React, { useState, useEffect } from "react";
import { Supplier } from "@/entities/Supplier";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Briefcase, Plus, Phone, Mail, Globe, Star } from "lucide-react";

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSuppliers();
  }, []);

  const loadSuppliers = async () => {
    setIsLoading(true);
    try {
      const supplierList = await Supplier.list();
      setSuppliers(supplierList);
    } catch (error) {
      console.error("Error loading suppliers:", error);
    }
    setIsLoading(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'contract_signed': return 'bg-green-100 text-green-800';
      case 'paid': return 'bg-blue-100 text-blue-800';
      case 'booked': return 'bg-purple-100 text-purple-800';
      case 'quote_received': return 'bg-yellow-100 text-yellow-800';
      case 'contacted': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      venue: 'bg-purple-100 text-purple-800',
      catering: 'bg-orange-100 text-orange-800',
      photography: 'bg-blue-100 text-blue-800',
      flowers: 'bg-green-100 text-green-800',
      music: 'bg-pink-100 text-pink-800',
      attire: 'bg-indigo-100 text-indigo-800',
      transportation: 'bg-yellow-100 text-yellow-800',
      decorations: 'bg-rose-100 text-rose-800',
      stationery: 'bg-cyan-100 text-cyan-800',
      rings: 'bg-amber-100 text-amber-800',
      planning: 'bg-emerald-100 text-emerald-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="p-6 md:p-8 space-y-8 bg-gradient-to-br from-rose-50/30 to-pink-50/30 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Wedding Suppliers</h1>
          <p className="text-gray-600 mt-1">Manage your wedding vendors and service providers</p>
        </div>
        <Button className="bg-rose-600 hover:bg-rose-700">
          <Plus className="w-4 h-4 mr-2" />
          Add Supplier
        </Button>
      </div>

      <Card className="bg-white/80 backdrop-blur-sm border-rose-100 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-rose-600" />
            Your Suppliers
          </CardTitle>
        </CardHeader>
        <CardContent>
          {suppliers.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {suppliers.map((supplier) => (
                <Card key={supplier.id} className="border border-gray-100 hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{supplier.company_name}</CardTitle>
                        {supplier.contact_person && (
                          <p className="text-sm text-gray-600">{supplier.contact_person}</p>
                        )}
                      </div>
                      <div className="flex flex-col gap-2">
                        <Badge className={getStatusColor(supplier.status)}>
                          {supplier.status.replace('_', ' ')}
                        </Badge>
                        <Badge className={getCategoryColor(supplier.category)}>
                          {supplier.category}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex flex-col gap-2">
                        {supplier.email && (
                          <div className="flex items-center gap-2 text-sm">
                            <Mail className="w-4 h-4 text-gray-400" />
                            <a href={`mailto:${supplier.email}`} className="hover:text-rose-600">
                              {supplier.email}
                            </a>
                          </div>
                        )}
                        
                        {supplier.phone && (
                          <div className="flex items-center gap-2 text-sm">
                            <Phone className="w-4 h-4 text-gray-400" />
                            <a href={`tel:${supplier.phone}`} className="hover:text-rose-600">
                              {supplier.phone}
                            </a>
                          </div>
                        )}

                        {supplier.website && (
                          <div className="flex items-center gap-2 text-sm">
                            <Globe className="w-4 h-4 text-gray-400" />
                            <a 
                              href={supplier.website.startsWith('http') ? supplier.website : `https://${supplier.website}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-rose-600"
                            >
                              {supplier.website}
                            </a>
                          </div>
                        )}
                      </div>

                      {supplier.rating && (
                        <div className="flex items-center gap-2 text-sm">
                          <Star className="w-4 h-4 text-yellow-500 fill-current" />
                          <span>{supplier.rating}/5 stars</span>
                        </div>
                      )}

                      <div className="flex flex-col gap-1 text-sm">
                        {supplier.quoted_price && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Quoted:</span>
                            <span className="font-medium">${supplier.quoted_price.toLocaleString()}</span>
                          </div>
                        )}
                        {supplier.final_price && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Final:</span>
                            <span className="font-semibold text-gray-900">${supplier.final_price.toLocaleString()}</span>
                          </div>
                        )}
                      </div>

                      {supplier.notes && (
                        <p className="text-sm text-gray-600 italic">{supplier.notes}</p>
                      )}
                    </div>

                    <div className="flex gap-2 mt-4">
                      <Button variant="outline" size="sm">
                        Edit
                      </Button>
                      <Button variant="outline" size="sm">
                        Contact
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No suppliers added yet</p>
              <p className="text-sm text-gray-400">Add your first supplier to get started</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}