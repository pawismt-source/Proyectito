import React, { useState, useEffect } from "react";
import { Guest } from "@/entities/Guest";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  Plus, 
  Search,
  Mail,
  Phone,
  UserCheck,
  UserX,
  Clock,
  Filter
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";

const RSVP_STATUS_OPTIONS = [
  { value: "pending", label: "Pending", color: "bg-yellow-100 text-yellow-800", icon: Clock },
  { value: "attending", label: "Attending", color: "bg-green-100 text-green-800", icon: UserCheck },
  { value: "not_attending", label: "Not Attending", color: "bg-red-100 text-red-800", icon: UserX },
  { value: "maybe", label: "Maybe", color: "bg-blue-100 text-blue-800", icon: Clock }
];

const GROUP_OPTIONS = [
  { value: "family_bride", label: "Bride's Family" },
  { value: "family_groom", label: "Groom's Family" },
  { value: "friends_bride", label: "Bride's Friends" },
  { value: "friends_groom", label: "Groom's Friends" },
  { value: "work", label: "Work Colleagues" },
  { value: "other", label: "Other" }
];

const EVENT_OPTIONS = [
  { value: "ceremony", label: "Ceremony" },
  { value: "reception", label: "Reception" },
  { value: "rehearsal", label: "Rehearsal" }
];

export default function GuestList() {
  const [guests, setGuests] = useState([]);
  const [filteredGuests, setFilteredGuests] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [editingGuest, setEditingGuest] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterGroup, setFilterGroup] = useState("all");
  const [filterRsvp, setFilterRsvp] = useState("all");
  const [isLoading, setIsLoading] = useState(true);

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    address: "",
    rsvp_status: "pending",
    plus_one: false,
    plus_one_name: "",
    dietary_restrictions: "",
    group: "",
    invited_to: []
  });

  useEffect(() => {
    loadGuests();
  }, []);

  useEffect(() => {
    let filtered = guests;

    if (searchTerm) {
      filtered = filtered.filter(guest => 
        guest.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        guest.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterGroup !== "all") {
      filtered = filtered.filter(guest => guest.group === filterGroup);
    }

    if (filterRsvp !== "all") {
      filtered = filtered.filter(guest => guest.rsvp_status === filterRsvp);
    }

    setFilteredGuests(filtered);
  }, [guests, searchTerm, filterGroup, filterRsvp]);

  const loadGuests = async () => {
    setIsLoading(true);
    try {
      const guestList = await Guest.list();
      setGuests(guestList);
    } catch (error) {
      console.error("Error loading guests:", error);
    }
    setIsLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingGuest) {
        await Guest.update(editingGuest.id, formData);
      } else {
        await Guest.create(formData);
      }

      resetForm();
      loadGuests();
    } catch (error) {
      console.error("Error saving guest:", error);
    }
  };

  const resetForm = () => {
    setFormData({
      full_name: "",
      email: "",
      phone: "",
      address: "",
      rsvp_status: "pending",
      plus_one: false,
      plus_one_name: "",
      dietary_restrictions: "",
      group: "",
      invited_to: []
    });
    setEditingGuest(null);
    setShowDialog(false);
  };

  const handleEdit = (guest) => {
    setFormData({
      full_name: guest.full_name,
      email: guest.email || "",
      phone: guest.phone || "",
      address: guest.address || "",
      rsvp_status: guest.rsvp_status,
      plus_one: guest.plus_one || false,
      plus_one_name: guest.plus_one_name || "",
      dietary_restrictions: guest.dietary_restrictions || "",
      group: guest.group,
      invited_to: guest.invited_to || []
    });
    setEditingGuest(guest);
    setShowDialog(true);
  };

  const handleDelete = async (id) => {
    try {
      await Guest.delete(id);
      loadGuests();
    } catch (error) {
      console.error("Error deleting guest:", error);
    }
  };

  const rsvpStats = RSVP_STATUS_OPTIONS.map(status => ({
    ...status,
    count: guests.filter(guest => guest.rsvp_status === status.value).length
  }));

  const totalGuests = guests.reduce((sum, guest) => {
    return sum + 1 + (guest.plus_one ? 1 : 0);
  }, 0);

  const confirmedGuests = guests
    .filter(guest => guest.rsvp_status === 'attending')
    .reduce((sum, guest) => {
      return sum + 1 + (guest.plus_one ? 1 : 0);
    }, 0);

  return (
    <div className="p-6 md:p-8 space-y-8 bg-gradient-to-br from-rose-50/30 to-pink-50/30 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Guest List</h1>
          <p className="text-gray-600 mt-1">Manage your wedding guests and RSVPs</p>
        </div>
        <Button 
          onClick={() => setShowDialog(true)}
          className="bg-rose-600 hover:bg-rose-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Guest
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-white/80 backdrop-blur-sm border-rose-100 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-gradient-to-r from-blue-400 to-cyan-400">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Total Guests</p>
                <p className="text-2xl font-bold text-gray-900">{totalGuests}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 backdrop-blur-sm border-rose-100 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-gradient-to-r from-green-400 to-emerald-400">
                <UserCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Confirmed</p>
                <p className="text-2xl font-bold text-gray-900">{confirmedGuests}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 backdrop-blur-sm border-rose-100 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-gradient-to-r from-yellow-400 to-orange-400">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Pending</p>
                <p className="text-2xl font-bold text-gray-900">
                  {rsvpStats.find(s => s.value === 'pending')?.count || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 backdrop-blur-sm border-rose-100 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-gradient-to-r from-purple-400 to-pink-400">
                <Mail className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Response Rate</p>
                <p className="text-2xl font-bold text-gray-900">
                  {guests.length > 0 ? Math.round(((guests.length - (rsvpStats.find(s => s.value === 'pending')?.count || 0)) / guests.length) * 100) : 0}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-white/80 backdrop-blur-sm border-rose-100 shadow-lg">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search guests..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={filterGroup} onValueChange={setFilterGroup}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by group" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Groups</SelectItem>
                {GROUP_OPTIONS.map((group) => (
                  <SelectItem key={group.value} value={group.value}>
                    {group.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filterRsvp} onValueChange={setFilterRsvp}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by RSVP" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All RSVP Status</SelectItem>
                {RSVP_STATUS_OPTIONS.map((status) => (
                  <SelectItem key={status.value} value={status.value}>
                    {status.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button variant="outline" onClick={() => {
              setSearchTerm("");
              setFilterGroup("all");
              setFilterRsvp("all");
            }}>
              <Filter className="w-4 h-4 mr-2" />
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Guest List */}
      <Card className="bg-white/80 backdrop-blur-sm border-rose-100 shadow-lg">
        <CardHeader>
          <CardTitle>Guests ({filteredGuests.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredGuests.length > 0 ? (
            <div className="space-y-4">
              {filteredGuests.map((guest) => {
                const statusInfo = RSVP_STATUS_OPTIONS.find(s => s.value === guest.rsvp_status);
                const StatusIcon = statusInfo?.icon || Clock;
                
                return (
                  <div key={guest.id} className="p-4 border border-gray-100 rounded-lg hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">{guest.full_name}</h4>
                        {guest.plus_one && guest.plus_one_name && (
                          <p className="text-sm text-gray-600">+ {guest.plus_one_name}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={statusInfo?.color}>
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {statusInfo?.label}
                        </Badge>
                        <Badge variant="outline">
                          {GROUP_OPTIONS.find(g => g.value === guest.group)?.label}
                        </Badge>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="space-y-1">
                        {guest.email && (
                          <div className="flex items-center gap-2 text-gray-600">
                            <Mail className="w-4 h-4" />
                            <a href={`mailto:${guest.email}`} className="hover:text-rose-600">
                              {guest.email}
                            </a>
                          </div>
                        )}
                        {guest.phone && (
                          <div className="flex items-center gap-2 text-gray-600">
                            <Phone className="w-4 h-4" />
                            <a href={`tel:${guest.phone}`} className="hover:text-rose-600">
                              {guest.phone}
                            </a>
                          </div>
                        )}
                      </div>

                      <div className="space-y-1">
                        {guest.dietary_restrictions && (
                          <p className="text-gray-600">
                            <span className="font-medium">Diet:</span> {guest.dietary_restrictions}
                          </p>
                        )}
                        {guest.invited_to && guest.invited_to.length > 0 && (
                          <div className="flex gap-1 flex-wrap">
                            {guest.invited_to.map((event) => (
                              <Badge key={event} variant="secondary" className="text-xs">
                                {EVENT_OPTIONS.find(e => e.value === event)?.label}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 mt-3">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(guest)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(guest.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">
                {guests.length === 0 ? "No guests added yet" : "No guests match your filters"}
              </p>
              <p className="text-sm text-gray-400">
                {guests.length === 0 ? "Add your first guest to get started" : "Try adjusting your search criteria"}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={(open) => !open && resetForm()}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingGuest ? 'Edit Guest' : 'Add Guest'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="full_name">Full Name</Label>
              <Input
                id="full_name"
                value={formData.full_name}
                onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                placeholder="Guest's full name"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  placeholder="email@example.com"
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  placeholder="(555) 123-4567"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="address">Address</Label>
              <Textarea
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
                placeholder="Mailing address"
                rows={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="group">Group</Label>
                <Select
                  value={formData.group}
                  onValueChange={(value) => setFormData({...formData, group: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select group" />
                  </SelectTrigger>
                  <SelectContent>
                    {GROUP_OPTIONS.map((group) => (
                      <SelectItem key={group.value} value={group.value}>
                        {group.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="rsvp_status">RSVP Status</Label>
                <Select
                  value={formData.rsvp_status}
                  onValueChange={(value) => setFormData({...formData, rsvp_status: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="RSVP status" />
                  </SelectTrigger>
                  <SelectContent>
                    {RSVP_STATUS_OPTIONS.map((status) => (
                      <SelectItem key={status.value} value={status.value}>
                        {status.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="plus_one"
                checked={formData.plus_one}
                onCheckedChange={(checked) => setFormData({...formData, plus_one: checked})}
              />
              <Label htmlFor="plus_one">Has Plus One</Label>
            </div>

            {formData.plus_one && (
              <div>
                <Label htmlFor="plus_one_name">Plus One Name</Label>
                <Input
                  id="plus_one_name"
                  value={formData.plus_one_name}
                  onChange={(e) => setFormData({...formData, plus_one_name: e.target.value})}
                  placeholder="Plus one's name"
                />
              </div>
            )}

            <div>
              <Label htmlFor="dietary_restrictions">Dietary Restrictions</Label>
              <Input
                id="dietary_restrictions"
                value={formData.dietary_restrictions}
                onChange={(e) => setFormData({...formData, dietary_restrictions: e.target.value})}
                placeholder="Any dietary restrictions"
              />
            </div>

            <div>
              <Label>Invited To</Label>
              <div className="flex gap-4 mt-2">
                {EVENT_OPTIONS.map((event) => (
                  <div key={event.value} className="flex items-center space-x-2">
                    <Checkbox
                      id={event.value}
                      checked={formData.invited_to.includes(event.value)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setFormData({
                            ...formData,
                            invited_to: [...formData.invited_to, event.value]
                          });
                        } else {
                          setFormData({
                            ...formData,
                            invited_to: formData.invited_to.filter(e => e !== event.value)
                          });
                        }
                      }}
                    />
                    <Label htmlFor={event.value} className="text-sm">
                      {event.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>
              <Button type="submit" className="bg-rose-600 hover:bg-rose-700">
                {editingGuest ? 'Update' : 'Add'} Guest
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}