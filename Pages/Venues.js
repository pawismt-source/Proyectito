import React, { useState, useEffect } from "react";
import { Venue } from "@/entities/Venue";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2, Plus, MapPin, Users, Star } from "lucide-react";

export default function Venues() {
  const [venues, setVenues] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadVenues();
  }, []);

  const loadVenues = async () => {
    setIsLoading(true);
    try {
      const venueList = await Venue.list();
      setVenues(venueList);
    } catch (error) {
      console.error("Error loading venues:", error);
    }
    setIsLoading(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'contract_signed': return 'bg-green-100 text-green-800';
      case 'booked': return 'bg-blue-100 text-blue-800';
      case 'visited': return 'bg-purple-100 text-purple-800';
      case 'quote_requested': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'ceremony': return 'bg-pink-100 text-pink-800';
      case 'reception': return 'bg-blue-100 text-blue-800';
      case 'both': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-8 bg-gradient-to-br from-rose-50/30 to-pink-50/30 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Wedding Venues</h1>
          <p className="text-gray-600 mt-1">Compare and track potential venues</p>
        </div>
        <Button className="bg-rose-600 hover:bg-rose-700">
          <Plus className="w-4 h-4 mr-2" />
          Add Venue
        </Button>
      </div>

      <Card className="bg-white/80 backdrop-blur-sm border-rose-100 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-rose-600" />
            Venue Options
          </CardTitle>
        </CardHeader>
        <CardContent>
          {venues.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {venues.map((venue) => (
                <Card key={venue.id} className="border border-gray-100 hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{venue.name}</CardTitle>
                        {venue.address && (
                          <div className="flex items-center gap-1 text-sm text-gray-600 mt-1">
                            <MapPin className="w-3 h-3" />
                            {venue.address}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col gap-2">
                        <Badge className={getStatusColor(venue.status)}>
                          {venue.status.replace('_', ' ')}
                        </Badge>
                        <Badge className={getTypeColor(venue.type)}>
                          {venue.type}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {venue.capacity && (
                        <div className="flex items-center gap-2 text-sm">
                          <Users className="w-4 h-4 text-gray-400" />
                          <span>Capacity: {venue.capacity} guests</span>
                        </div>
                      )}
                      
                      {venue.rating && (
                        <div className="flex items-center gap-2 text-sm">
                          <Star className="w-4 h-4 text-yellow-500 fill-current" />
                          <span>{venue.rating}/5 stars</span>
                        </div>
                      )}

                      {venue.total_cost && (
                        <div className="text-lg font-semibold text-gray-900">
                          ${venue.total_cost.toLocaleString()}
                          {venue.price_per_person && (
                            <span className="text-sm font-normal text-gray-600">
                              {' '}(${venue.price_per_person}/person)
                            </span>
                          )}
                        </div>
                      )}

                      {venue.amenities && venue.amenities.length > 0 && (
                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-1">Amenities:</p>
                          <div className="flex flex-wrap gap-1">
                            {venue.amenities.slice(0, 3).map((amenity, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {amenity}
                              </Badge>
                            ))}
                            {venue.amenities.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{venue.amenities.length - 3} more
                              </Badge>
                            )}
                          </div>
                        </div>
                      )}

                      {venue.notes && (
                        <p className="text-sm text-gray-600 italic">{venue.notes}</p>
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
              <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No venues added yet</p>
              <p className="text-sm text-gray-400">Add your first venue to get started</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}