import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { WeddingRole, User } from "@/entities/all";
import { 
  Heart, 
  LayoutDashboard, 
  DollarSign, 
  Users, 
  Calendar,
  Building2,
  Briefcase,
  ChefHat,
  UserCheck,
  StickyNote,
  Crown
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";

const navigationItems = [
  {
    title: "Dashboard",
    url: createPageUrl("Dashboard"),
    icon: LayoutDashboard,
    roles: ["all"]
  },
  {
    title: "Budget",
    url: createPageUrl("Budget"),
    icon: DollarSign,
    roles: ["bride", "groom", "coordinator"]
  },
  {
    title: "Guest List",
    url: createPageUrl("GuestList"),
    icon: Users,
    roles: ["all"]
  },
  {
    title: "Seating Chart",
    url: createPageUrl("Seating"),
    icon: UserCheck,
    roles: ["bride", "groom", "coordinator"]
  },
  {
    title: "Menu Planning",
    url: createPageUrl("Menu"),
    icon: ChefHat,
    roles: ["bride", "groom", "coordinator"]
  },
  {
    title: "Timeline",
    url: createPageUrl("Timeline"),
    icon: Calendar,
    roles: ["all"]
  },
  {
    title: "Venues",
    url: createPageUrl("Venues"),
    icon: Building2,
    roles: ["bride", "groom", "coordinator"]
  },
  {
    title: "Suppliers",
    url: createPageUrl("Suppliers"),
    icon: Briefcase,
    roles: ["bride", "groom", "coordinator"]
  },
  {
    title: "Notes",
    url: createPageUrl("Notes"),
    icon: StickyNote,
    roles: ["all"]
  }
];

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [userRole, setUserRole] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    loadUserRole();
  }, []);

  const loadUserRole = async () => {
    try {
      const user = await User.me();
      setCurrentUser(user);
      
      const roles = await WeddingRole.list();
      const myRole = roles.find(role => role.user_email === user.email);
      setUserRole(myRole);
    } catch (error) {
      console.error("Error loading user role:", error);
    }
  };

  const canAccessItem = (item) => {
    if (!userRole) return false;
    return item.roles.includes("all") || item.roles.includes(userRole.role);
  };

  const visibleItems = navigationItems.filter(canAccessItem);

  const getRoleInfo = () => {
    if (!userRole) return { label: "User", color: "bg-gray-100 text-gray-800", icon: Users };
    
    const roleConfig = {
      bride: { label: "Bride", color: "bg-pink-100 text-pink-800", icon: Crown },
      groom: { label: "Groom", color: "bg-blue-100 text-blue-800", icon: Crown },
      coordinator: { label: "Coordinator", color: "bg-purple-100 text-purple-800", icon: Briefcase },
      family_member: { label: "Family", color: "bg-green-100 text-green-800", icon: Users },
      wedding_party: { label: "Wedding Party", color: "bg-orange-100 text-orange-800", icon: Users }
    };
    
    return roleConfig[userRole.role] || { label: "User", color: "bg-gray-100 text-gray-800", icon: Users };
  };

  const roleInfo = getRoleInfo();
  const RoleIcon = roleInfo.icon;

  return (
    <SidebarProvider>
      <style>{`
        :root {
          --rose-gold: #e8b4b8;
          --blush: #f7e7e7;
          --sage: #a8c09a;
          --cream: #faf8f5;
          --warm-gray: #6b7280;
          --deep-rose: #be7c7c;
        }
      `}</style>
      
      <div className="min-h-screen flex w-full bg-gradient-to-br from-rose-50 to-pink-50">
        <Sidebar className="border-r border-rose-100 bg-white/80 backdrop-blur-sm">
          <SidebarHeader className="border-b border-rose-100 p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-rose-400 to-pink-400 rounded-full flex items-center justify-center shadow-md">
                <Heart className="w-6 h-6 text-white fill-current" />
              </div>
              <div className="flex-1">
                <h2 className="font-bold text-gray-900 text-lg">DreamDay</h2>
                <div className="flex items-center gap-2">
                  <Badge className={`text-xs ${roleInfo.color}`}>
                    <RoleIcon className="w-3 h-3 mr-1" />
                    {roleInfo.label}
                  </Badge>
                </div>
              </div>
            </div>
          </SidebarHeader>
          
          <SidebarContent className="p-3">
            <SidebarGroup>
              <SidebarGroupLabel className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 py-3">
                Planning Tools
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu className="space-y-1">
                  {visibleItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton 
                        asChild 
                        className={`hover:bg-rose-50 hover:text-rose-700 transition-all duration-200 rounded-xl mb-1 group ${
                          location.pathname === item.url 
                            ? 'bg-gradient-to-r from-rose-100 to-pink-100 text-rose-800 shadow-sm' 
                            : 'text-gray-600'
                        }`}
                      >
                        <Link to={item.url} className="flex items-center gap-3 px-4 py-3">
                          <item.icon className={`w-5 h-5 transition-colors ${
                            location.pathname === item.url ? 'text-rose-600' : 'text-gray-400'
                          }`} />
                          <span className="font-medium">{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className="border-t border-rose-100 p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-rose-200 to-pink-200 rounded-full flex items-center justify-center">
                <span className="text-rose-700 font-bold text-sm">
                  {currentUser?.full_name?.[0]?.toUpperCase() || '👤'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 text-sm truncate">
                  {currentUser?.full_name || 'User'}
                </p>
                <p className="text-xs text-gray-500 truncate">Making dreams come true</p>
              </div>
            </div>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col">
          <header className="bg-white/80 backdrop-blur-sm border-b border-rose-100 px-6 py-4 md:hidden">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="hover:bg-rose-50 p-2 rounded-lg transition-colors duration-200" />
              <h1 className="text-xl font-bold text-gray-900">DreamDay</h1>
            </div>
          </header>

          <div className="flex-1 overflow-auto">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}