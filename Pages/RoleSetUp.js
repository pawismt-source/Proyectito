import React, { useState, useEffect, useCallback } from "react";
import { WeddingRole, User } from "@/entities/all";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, Users, Crown, Briefcase, UserPlus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

const ROLE_OPTIONS = [
  {
    value: "bride",
    label: "Bride",
    icon: Crown,
    color: "bg-pink-500",
    description: "Full access to all wedding planning features"
  },
  {
    value: "groom", 
    label: "Groom",
    icon: Crown,
    color: "bg-blue-500",
    description: "Full access to all wedding planning features"
  },
  {
    value: "coordinator",
    label: "Wedding Coordinator",
    icon: Briefcase,
    color: "bg-purple-500", 
    description: "Professional coordinator with full management access"
  },
  {
    value: "family_member",
    label: "Family Member",
    icon: Users,
    color: "bg-green-500",
    description: "Helper with limited access to specific areas"
  }
];

export default function RoleSetup() {
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [allRoles, setAllRoles] = useState([]);
  const navigate = useNavigate();

  const loadUserData = useCallback(async () => {
    try {
      const user = await User.me();
      setCurrentUser(user);
      
      const roles = await WeddingRole.list();
      setAllRoles(roles);
      
      const myRole = roles.find(role => role.user_email === user.email);
      setUserRole(myRole);
      
      // If user already has a role, redirect to dashboard
      if (myRole) {
        navigate(createPageUrl("Dashboard"));
      }
    } catch (error) {
      console.error("Error loading user data:", error);
    }
  }, [navigate]);

  useEffect(() => {
    loadUserData();
  }, [loadUserData]);

  const handleRoleSelection = async (selectedRole) => {
    try {
      const permissions = selectedRole === 'bride' || selectedRole === 'groom' || selectedRole === 'coordinator'
        ? ["view_all", "edit_budget", "edit_guests", "edit_tasks", "edit_suppliers", "edit_venues", "manage_seating"]
        : ["view_all", "edit_tasks"];

      await WeddingRole.create({
        user_email: currentUser.email,
        role: selectedRole,
        name: currentUser.full_name,
        permissions
      });

      navigate(createPageUrl("Dashboard"));
    } catch (error) {
      console.error("Error setting role:", error);
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 to-pink-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50 flex items-center justify-center p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-gradient-to-r from-rose-400 to-pink-400 rounded-full flex items-center justify-center shadow-xl">
              <Heart className="w-10 h-10 text-white fill-current" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Welcome to DreamDay</h1>
          <p className="text-xl text-gray-600 mb-2">
            Hi {currentUser.full_name}! Let's set up your role in this wedding.
          </p>
          <p className="text-gray-500">
            Choose your role to get personalized features and permissions.
          </p>
        </div>

        {/* Role Selection Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {ROLE_OPTIONS.map((role) => {
            const Icon = role.icon;
            return (
              <Card 
                key={role.value} 
                className="cursor-pointer hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border-2 border-transparent hover:border-rose-200 bg-white/80 backdrop-blur-sm"
                onClick={() => handleRoleSelection(role.value)}
              >
                <CardHeader className="text-center pb-4">
                  <div className="flex justify-center mb-4">
                    <div className={`w-16 h-16 ${role.color} rounded-full flex items-center justify-center shadow-lg`}>
                      <Icon className="w-8 h-8 text-white" />
                    </div>
                  </div>
                  <CardTitle className="text-2xl font-bold text-gray-900">
                    {role.label}
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-gray-600 mb-6 leading-relaxed">
                    {role.description}
                  </p>
                  <Button 
                    className={`w-full ${role.color} hover:opacity-90 text-white border-none shadow-lg`}
                  >
                    Select {role.label} Role
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Existing Team Members */}
        {allRoles.length > 0 && (
          <Card className="mt-12 bg-white/80 backdrop-blur-sm border-rose-100">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-rose-600" />
                Wedding Team
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {allRoles.map((member) => (
                  <div key={member.id} className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                    <div className="w-10 h-10 bg-rose-100 rounded-full flex items-center justify-center">
                      <span className="text-rose-600 font-semibold">
                        {member.name[0].toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{member.name}</p>
                      <Badge variant="outline" className="text-xs">
                        {ROLE_OPTIONS.find(r => r.value === member.role)?.label}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}