import React, { useState, useEffect, useCallback } from "react";
import { Wedding, Budget, Guest, Task, Supplier, Venue, User, WeddingRole } from "@/entities/all";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Heart, 
  DollarSign, 
  Users, 
  CheckCircle, 
  Calendar,
  MapPin,
  TrendingUp,
  AlertTriangle,
  Clock,
  Crown,
  UserPlus
} from "lucide-react";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import StatsCard from "../components/dashboard/StatsCard";
import CountdownTimer from "../components/dashboard/CountdownTimer";

export default function Dashboard() {
  const [wedding, setWedding] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [stats, setStats] = useState({
    totalBudget: 0,
    spentBudget: 0,
    guestCount: 0,
    rsvpCount: 0,
    completedTasks: 0,
    totalTasks: 0,
    confirmedSuppliers: 0,
    totalSuppliers: 0
  });
  const [upcomingTasks, setUpcomingTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadDashboardData = useCallback(async () => {
    setIsLoading(true);
    try {
      // Load wedding details
      const weddings = await Wedding.list();
      const currentWedding = weddings[0];
      setWedding(currentWedding);

      // Load budget data
      const budgets = await Budget.list();
      const totalBudget = currentWedding?.total_budget || budgets.reduce((sum, item) => sum + item.budgeted_amount, 0);
      const spentBudget = budgets.reduce((sum, item) => sum + item.actual_amount, 0);

      // Load guest data
      const guests = await Guest.list();
      const rsvpCount = guests.filter(guest => guest.rsvp_status === 'attending').length;

      // Load task data
      const tasks = await Task.list();
      const completedTasks = tasks.filter(task => task.status === 'completed').length;

      // Load supplier data
      const suppliers = await Supplier.list();
      const confirmedSuppliers = suppliers.filter(supplier => 
        supplier.status === 'booked' || supplier.status === 'contract_signed'
      ).length;

      // Get upcoming tasks (next 7 days)
      const upcoming = tasks
        .filter(task => task.status !== 'completed' && new Date(task.due_date) >= new Date())
        .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
        .slice(0, 5);

      setStats({
        totalBudget,
        spentBudget,
        guestCount: guests.length,
        rsvpCount,
        completedTasks,
        totalTasks: tasks.length,
        confirmedSuppliers,
        totalSuppliers: suppliers.length
      });
      setUpcomingTasks(upcoming);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    }
    setIsLoading(false);
  }, []);

  const checkUserRole = useCallback(async () => {
    try {
      const user = await User.me();
      const roles = await WeddingRole.list();
      const myRole = roles.find(role => role.user_email === user.email);
      
      if (!myRole) {
        // Redirect to role setup if no role found
        window.location.href = createPageUrl("RoleSetup");
        return;
      }
      
      setUserRole(myRole);
      loadDashboardData();
    } catch (error) {
      console.error("Error checking user role:", error);
      setIsLoading(false);
    }
  }, [loadDashboardData]);

  useEffect(() => {
    // Check if user has a role, if not redirect to role setup
    checkUserRole();
  }, [checkUserRole]);

  const budgetPercentage = stats.totalBudget > 0 ? (stats.spentBudget / stats.totalBudget) * 100 : 0;
  const taskProgress = stats.totalTasks > 0 ? (stats.completedTasks / stats.totalTasks) * 100 : 0;
  const rsvpProgress = stats.guestCount > 0 ? (stats.rsvpCount / stats.guestCount) * 100 : 0;

  const getRoleWelcome = () => {
    if (!userRole) return "Welcome to your wedding planning dashboard";
    
    const welcomes = {
      bride: "👰 Welcome, beautiful bride! Your special day awaits",
      groom: "🤵 Welcome, handsome groom! Let's plan your perfect day", 
      coordinator: "💼 Welcome, wedding coordinator! Ready to make magic happen",
      family_member: "👨‍👩‍👧‍👦 Welcome, dear family! Thanks for helping make this day special",
      wedding_party: "🎉 Welcome to the wedding party! Let's celebrate love"
    };
    
    return welcomes[userRole.role] || "Welcome to your wedding planning dashboard";
  };

  if (isLoading) {
    return (
      <div className="p-8 space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-rose-100 rounded w-64 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-32 bg-rose-50 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-8 bg-gradient-to-br from-rose-50/30 to-pink-50/30 min-h-screen">
      {/* Header */}
      <div className="text-center md:text-left">
        <div className="flex items-center gap-3 mb-3">
          {userRole?.role === 'bride' && <Crown className="w-8 h-8 text-pink-500" />}
          {userRole?.role === 'groom' && <Crown className="w-8 h-8 text-blue-500" />}
          <h1 className="text-4xl font-bold text-gray-900">
            {wedding ? `${wedding.bride_name} & ${wedding.groom_name}` : 'Your Wedding'}
          </h1>
        </div>
        <p className="text-gray-600 text-lg mb-2">
          {getRoleWelcome()}
        </p>
        <p className="text-gray-500">
          {wedding?.wedding_date 
            ? `${format(new Date(wedding.wedding_date), 'EEEE, MMMM do, yyyy')}`
            : 'Plan your perfect day'
          }
        </p>
      </div>

      {/* Role-specific Quick Actions */}
      {userRole?.role === 'coordinator' && (
        <Card className="bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-200 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-purple-800">
              <UserPlus className="w-5 h-5" />
              Coordinator Dashboard
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Link to={createPageUrl("Budget")}>
                <Button variant="outline" className="w-full border-purple-200 hover:bg-purple-50">
                  <DollarSign className="w-4 h-4 mr-2" />
                  Budget Review
                </Button>
              </Link>
              <Link to={createPageUrl("Seating")}>
                <Button variant="outline" className="w-full border-purple-200 hover:bg-purple-50">
                  <Users className="w-4 h-4 mr-2" />
                  Seating Chart
                </Button>
              </Link>
              <Link to={createPageUrl("Timeline")}>
                <Button variant="outline" className="w-full border-purple-200 hover:bg-purple-50">
                  <Calendar className="w-4 h-4 mr-2" />
                  Timeline
                </Button>
              </Link>
              <Link to={createPageUrl("Suppliers")}>
                <Button variant="outline" className="w-full border-purple-200 hover:bg-purple-50">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Suppliers
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Countdown Timer */}
      {wedding?.wedding_date && (
        <CountdownTimer weddingDate={wedding.wedding_date} />
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Budget Used"
          value={`$${stats.spentBudget.toLocaleString()}`}
          subtitle={`of $${stats.totalBudget.toLocaleString()}`}
          icon={DollarSign}
          gradient="from-emerald-400 to-teal-400"
          textColor="text-emerald-700"
        />
        <StatsCard
          title="Guests"
          value={stats.guestCount}
          subtitle={`${stats.rsvpCount} confirmed`}
          icon={Users}
          gradient="from-blue-400 to-cyan-400"
          textColor="text-blue-700"
        />
        <StatsCard
          title="Tasks Done"
          value={`${stats.completedTasks}/${stats.totalTasks}`}
          subtitle={`${Math.round(taskProgress)}% complete`}
          icon={CheckCircle}
          gradient="from-purple-400 to-indigo-400"
          textColor="text-purple-700"
        />
        <StatsCard
          title="Suppliers"
          value={stats.confirmedSuppliers}
          subtitle={`of ${stats.totalSuppliers} contacted`}
          icon={Heart}
          gradient="from-rose-400 to-pink-400"
          textColor="text-rose-700"
        />
      </div>

      {/* Progress Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Budget Progress */}
        <Card className="bg-white/80 backdrop-blur-sm border-rose-100 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <DollarSign className="w-5 h-5 text-emerald-600" />
              Budget Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Spent</span>
                <span className="font-semibold">${stats.spentBudget.toLocaleString()}</span>
              </div>
              <Progress 
                value={budgetPercentage} 
                className="h-3"
              />
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Budget</span>
                <span className="text-gray-700">${stats.totalBudget.toLocaleString()}</span>
              </div>
              <div className={`text-center text-sm font-medium ${
                budgetPercentage > 90 ? 'text-red-600' : 
                budgetPercentage > 70 ? 'text-amber-600' : 'text-emerald-600'
              }`}>
                {budgetPercentage.toFixed(1)}% used
              </div>
            </div>
          </CardContent>
        </Card>

        {/* RSVP Progress */}
        <Card className="bg-white/80 backdrop-blur-sm border-rose-100 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Users className="w-5 h-5 text-blue-600" />
              RSVP Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Confirmed</span>
                <span className="font-semibold">{stats.rsvpCount}</span>
              </div>
              <Progress 
                value={rsvpProgress} 
                className="h-3"
              />
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Invited</span>
                <span className="text-gray-700">{stats.guestCount}</span>
              </div>
              <div className="text-center text-sm font-medium text-blue-600">
                {rsvpProgress.toFixed(1)}% responded
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Task Progress */}
        <Card className="bg-white/80 backdrop-blur-sm border-rose-100 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <CheckCircle className="w-5 h-5 text-purple-600" />
              Task Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Completed</span>
                <span className="font-semibold">{stats.completedTasks}</span>
              </div>
              <Progress 
                value={taskProgress} 
                className="h-3"
              />
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Total</span>
                <span className="text-gray-700">{stats.totalTasks}</span>
              </div>
              <div className="text-center text-sm font-medium text-purple-600">
                {taskProgress.toFixed(1)}% complete
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Tasks */}
      <Card className="bg-white/80 backdrop-blur-sm border-rose-100 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-rose-600" />
            Upcoming Tasks
            {userRole?.role && (
              <Badge variant="outline" className="ml-auto">
                {userRole.role === 'bride' ? 'Your Tasks' : 
                 userRole.role === 'groom' ? 'Your Tasks' : 
                 'Team Tasks'}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {upcomingTasks.length > 0 ? (
            <div className="space-y-4">
              {upcomingTasks.map((task) => (
                <div key={task.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900">{task.title}</h4>
                    <p className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                      <Calendar className="w-4 h-4" />
                      Due: {format(new Date(task.due_date), 'MMM d, yyyy')}
                      {task.assigned_to && (
                        <Badge variant="outline" className="ml-2">
                          {task.assigned_to}
                        </Badge>
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge 
                      variant="outline" 
                      className={
                        task.priority === 'urgent' ? 'border-red-300 text-red-700' :
                        task.priority === 'high' ? 'border-orange-300 text-orange-700' :
                        task.priority === 'medium' ? 'border-yellow-300 text-yellow-700' :
                        'border-green-300 text-green-700'
                      }
                    >
                      {task.priority}
                    </Badge>
                    <Badge variant="secondary" className="bg-rose-100 text-rose-800">
                      {task.category}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <CheckCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No upcoming tasks</p>
              <p className="text-sm text-gray-400">You're all caught up!</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}