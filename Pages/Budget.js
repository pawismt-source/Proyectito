import React, { useState, useEffect } from "react";
import { Budget } from "@/entities/Budget";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  DollarSign, 
  Plus, 
  Edit, 
  Trash2, 
  TrendingUp,
  PieChart,
  CreditCard
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

const CATEGORIES = [
  { value: "venue", label: "Venue", color: "bg-purple-100 text-purple-800" },
  { value: "catering", label: "Catering", color: "bg-orange-100 text-orange-800" },
  { value: "photography", label: "Photography", color: "bg-blue-100 text-blue-800" },
  { value: "flowers", label: "Flowers", color: "bg-green-100 text-green-800" },
  { value: "music", label: "Music", color: "bg-pink-100 text-pink-800" },
  { value: "attire", label: "Attire", color: "bg-indigo-100 text-indigo-800" },
  { value: "transportation", label: "Transportation", color: "bg-yellow-100 text-yellow-800" },
  { value: "decorations", label: "Decorations", color: "bg-rose-100 text-rose-800" },
  { value: "stationery", label: "Stationery", color: "bg-cyan-100 text-cyan-800" },
  { value: "rings", label: "Rings", color: "bg-amber-100 text-amber-800" },
  { value: "honeymoon", label: "Honeymoon", color: "bg-emerald-100 text-emerald-800" },
  { value: "miscellaneous", label: "Miscellaneous", color: "bg-gray-100 text-gray-800" }
];

export default function Budget() {
  const [budgetItems, setBudgetItems] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [formData, setFormData] = useState({
    category: "",
    item_name: "",
    budgeted_amount: "",
    actual_amount: "",
    vendor: "",
    paid: false,
    notes: ""
  });

  useEffect(() => {
    loadBudgetItems();
  }, []);

  const loadBudgetItems = async () => {
    setIsLoading(true);
    try {
      const items = await Budget.list();
      setBudgetItems(items);
    } catch (error) {
      console.error("Error loading budget items:", error);
    }
    setIsLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        budgeted_amount: parseFloat(formData.budgeted_amount),
        actual_amount: parseFloat(formData.actual_amount) || 0
      };

      if (editingItem) {
        await Budget.update(editingItem.id, data);
      } else {
        await Budget.create(data);
      }

      resetForm();
      loadBudgetItems();
    } catch (error) {
      console.error("Error saving budget item:", error);
    }
  };

  const resetForm = () => {
    setFormData({
      category: "",
      item_name: "",
      budgeted_amount: "",
      actual_amount: "",
      vendor: "",
      paid: false,
      notes: ""
    });
    setEditingItem(null);
    setShowDialog(false);
  };

  const handleEdit = (item) => {
    setFormData({
      category: item.category,
      item_name: item.item_name,
      budgeted_amount: item.budgeted_amount.toString(),
      actual_amount: item.actual_amount?.toString() || "",
      vendor: item.vendor || "",
      paid: item.paid || false,
      notes: item.notes || ""
    });
    setEditingItem(item);
    setShowDialog(true);
  };

  const handleDelete = async (id) => {
    try {
      await Budget.delete(id);
      loadBudgetItems();
    } catch (error) {
      console.error("Error deleting budget item:", error);
    }
  };

  const totalBudget = budgetItems.reduce((sum, item) => sum + item.budgeted_amount, 0);
  const totalSpent = budgetItems.reduce((sum, item) => sum + (item.actual_amount || 0), 0);
  const budgetUsedPercentage = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  const categoryData = CATEGORIES.map(cat => {
    const items = budgetItems.filter(item => item.category === cat.value);
    const budgeted = items.reduce((sum, item) => sum + item.budgeted_amount, 0);
    const spent = items.reduce((sum, item) => sum + (item.actual_amount || 0), 0);
    return { ...cat, budgeted, spent, items: items.length };
  }).filter(cat => cat.budgeted > 0);

  return (
    <div className="p-6 md:p-8 space-y-8 bg-gradient-to-br from-rose-50/30 to-pink-50/30 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Wedding Budget</h1>
          <p className="text-gray-600 mt-1">Track your expenses and stay on budget</p>
        </div>
        <Button 
          onClick={() => setShowDialog(true)}
          className="bg-rose-600 hover:bg-rose-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Budget Item
        </Button>
      </div>

      {/* Budget Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-white/80 backdrop-blur-sm border-rose-100 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400">
                <DollarSign className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Total Budget</p>
                <p className="text-2xl font-bold text-gray-900">${totalBudget.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 backdrop-blur-sm border-rose-100 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-gradient-to-r from-rose-400 to-pink-400">
                <CreditCard className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Total Spent</p>
                <p className="text-2xl font-bold text-gray-900">${totalSpent.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 backdrop-blur-sm border-rose-100 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-gradient-to-r from-purple-400 to-indigo-400">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Remaining</p>
                <p className={`text-2xl font-bold ${
                  totalBudget - totalSpent >= 0 ? 'text-emerald-600' : 'text-red-600'
                }`}>
                  ${(totalBudget - totalSpent).toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Budget Progress */}
      <Card className="bg-white/80 backdrop-blur-sm border-rose-100 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PieChart className="w-5 h-5 text-rose-600" />
            Budget Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between items-center text-sm">
              <span>Overall Progress</span>
              <span className="font-semibold">{budgetUsedPercentage.toFixed(1)}%</span>
            </div>
            <Progress value={budgetUsedPercentage} className="h-3" />
            <div className={`text-center text-sm font-medium ${
              budgetUsedPercentage > 100 ? 'text-red-600' :
              budgetUsedPercentage > 80 ? 'text-amber-600' : 'text-emerald-600'
            }`}>
              {budgetUsedPercentage > 100 ? 'Over Budget!' :
               budgetUsedPercentage > 80 ? 'Approaching Limit' : 'On Track'}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Category Breakdown */}
      <Card className="bg-white/80 backdrop-blur-sm border-rose-100 shadow-lg">
        <CardHeader>
          <CardTitle>Budget by Category</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {categoryData.map((category) => (
              <div key={category.value} className="p-4 border border-gray-100 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <Badge className={category.color}>
                    {category.label}
                  </Badge>
                  <span className="text-sm text-gray-500">{category.items} items</span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Budgeted: ${category.budgeted.toLocaleString()}</span>
                    <span>Spent: ${category.spent.toLocaleString()}</span>
                  </div>
                  <Progress 
                    value={category.budgeted > 0 ? (category.spent / category.budgeted) * 100 : 0} 
                    className="h-2"
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Budget Items List */}
      <Card className="bg-white/80 backdrop-blur-sm border-rose-100 shadow-lg">
        <CardHeader>
          <CardTitle>Budget Items</CardTitle>
        </CardHeader>
        <CardContent>
          {budgetItems.length > 0 ? (
            <div className="space-y-4">
              {budgetItems.map((item) => (
                <div key={item.id} className="p-4 border border-gray-100 rounded-lg hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-medium text-gray-900">{item.item_name}</h4>
                      <p className="text-sm text-gray-600">{item.vendor}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {item.paid && (
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                          Paid
                        </Badge>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(item)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(item.id)}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Category:</span>
                      <Badge className={CATEGORIES.find(c => c.value === item.category)?.color || "bg-gray-100 text-gray-800"}>
                        {CATEGORIES.find(c => c.value === item.category)?.label}
                      </Badge>
                    </div>
                    <div>
                      <span className="text-gray-500">Budgeted:</span>
                      <span className="font-medium"> ${item.budgeted_amount.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Actual:</span>
                      <span className="font-medium"> ${(item.actual_amount || 0).toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Difference:</span>
                      <span className={`font-medium ${
                        (item.actual_amount || 0) <= item.budgeted_amount ? 'text-green-600' : 'text-red-600'
                      }`}>
                        ${((item.actual_amount || 0) - item.budgeted_amount).toLocaleString()}
                      </span>
                    </div>
                  </div>
                  {item.notes && (
                    <p className="text-sm text-gray-600 mt-2 italic">{item.notes}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <DollarSign className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No budget items yet</p>
              <p className="text-sm text-gray-400">Add your first budget item to get started</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={(open) => !open && resetForm()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? 'Edit Budget Item' : 'Add Budget Item'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="category">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData({...formData, category: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="item_name">Item Name</Label>
              <Input
                id="item_name"
                value={formData.item_name}
                onChange={(e) => setFormData({...formData, item_name: e.target.value})}
                placeholder="e.g., Wedding venue rental"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="budgeted_amount">Budgeted Amount</Label>
                <Input
                  id="budgeted_amount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.budgeted_amount}
                  onChange={(e) => setFormData({...formData, budgeted_amount: e.target.value})}
                  placeholder="0.00"
                  required
                />
              </div>
              <div>
                <Label htmlFor="actual_amount">Actual Amount</Label>
                <Input
                  id="actual_amount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.actual_amount}
                  onChange={(e) => setFormData({...formData, actual_amount: e.target.value})}
                  placeholder="0.00"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="vendor">Vendor</Label>
              <Input
                id="vendor"
                value={formData.vendor}
                onChange={(e) => setFormData({...formData, vendor: e.target.value})}
                placeholder="Vendor or supplier name"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="paid"
                checked={formData.paid}
                onCheckedChange={(checked) => setFormData({...formData, paid: checked})}
              />
              <Label htmlFor="paid">Paid</Label>
            </div>

            <div>
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                placeholder="Additional notes..."
                rows={3}
              />
            </div>

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>
              <Button type="submit" className="bg-rose-600 hover:bg-rose-700">
                {editingItem ? 'Update' : 'Add'} Item
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}