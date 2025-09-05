import React, { useState, useEffect } from "react";
import { Menu, Supplier } from "@/entities/all";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  ChefHat, 
  Plus, 
  DollarSign,
  Utensils,
  Wine,
  Coffee
} from "lucide-react";

const COURSE_TYPES = [
  { value: "appetizer", label: "Appetizers", icon: "🥗" },
  { value: "salad", label: "Salads", icon: "🥬" },
  { value: "soup", label: "Soups", icon: "🍲" },
  { value: "main_course", label: "Main Course", icon: "🍽️" },
  { value: "dessert", label: "Desserts", icon: "🧁" },
  { value: "beverage", label: "Beverages", icon: "🥤" },
  { value: "cocktail", label: "Cocktails", icon: "🍸" }
];

const DIETARY_OPTIONS = [
  "vegetarian", "vegan", "gluten_free", "dairy_free", "nut_free", "halal", "kosher"
];

export default function MenuPage() {
  const [menuItems, setMenuItems] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState("all");

  const [formData, setFormData] = useState({
    course_type: "",
    dish_name: "",
    description: "",
    dietary_info: [],
    price_per_person: "",
    selected: false,
    supplier_id: ""
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [items, supplierList] = await Promise.all([
        Menu.list(),
        Supplier.filter({ category: "catering" })
      ]);
      setMenuItems(items);
      setSuppliers(supplierList);
    } catch (error) {
      console.error("Error loading menu data:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        price_per_person: parseFloat(formData.price_per_person) || 0
      };

      if (editingItem) {
        await Menu.update(editingItem.id, data);
      } else {
        await Menu.create(data);
      }

      resetForm();
      loadData();
    } catch (error) {
      console.error("Error saving menu item:", error);
    }
  };

  const resetForm = () => {
    setFormData({
      course_type: "",
      dish_name: "",
      description: "",
      dietary_info: [],
      price_per_person: "",
      selected: false,
      supplier_id: ""
    });
    setEditingItem(null);
    setShowDialog(false);
  };

  const handleEdit = (item) => {
    setFormData({
      course_type: item.course_type,
      dish_name: item.dish_name,
      description: item.description || "",
      dietary_info: item.dietary_info || [],
      price_per_person: item.price_per_person?.toString() || "",
      selected: item.selected || false,
      supplier_id: item.supplier_id || ""
    });
    setEditingItem(item);
    setShowDialog(true);
  };

  const toggleSelection = async (item) => {
    try {
      await Menu.update(item.id, { ...item, selected: !item.selected });
      loadData();
    } catch (error) {
      console.error("Error updating selection:", error);
    }
  };

  const filteredItems = selectedCourse === "all" 
    ? menuItems 
    : menuItems.filter(item => item.course_type === selectedCourse);

  const selectedItems = menuItems.filter(item => item.selected);
  const totalCost = selectedItems.reduce((sum, item) => sum + (item.price_per_person || 0), 0);

  const groupedItems = COURSE_TYPES.reduce((acc, course) => {
    acc[course.value] = filteredItems.filter(item => item.course_type === course.value);
    return acc;
  }, {});

  return (
    <div className="p-6 md:p-8 space-y-8 bg-gradient-to-br from-rose-50/30 to-pink-50/30 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Wedding Menu</h1>
          <p className="text-gray-600 mt-1">Plan your wedding banquet and beverages</p>
        </div>
        <Button 
          onClick={() => setShowDialog(true)}
          className="bg-rose-600 hover:bg-rose-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Menu Item
        </Button>
      </div>

      {/* Menu Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-white/80 backdrop-blur-sm border-rose-100 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-gradient-to-r from-orange-400 to-red-400">
                <Utensils className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Selected Items</p>
                <p className="text-2xl font-bold text-gray-900">{selectedItems.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 backdrop-blur-sm border-rose-100 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400">
                <DollarSign className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Cost Per Person</p>
                <p className="text-2xl font-bold text-gray-900">${totalCost.toFixed(2)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 backdrop-blur-sm border-rose-100 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-gradient-to-r from-purple-400 to-indigo-400">
                <ChefHat className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Total Items</p>
                <p className="text-2xl font-bold text-gray-900">{menuItems.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Course Filter */}
      <Card className="bg-white/80 backdrop-blur-sm border-rose-100 shadow-lg">
        <CardContent className="p-6">
          <div className="flex flex-wrap gap-2">
            <Button
              variant={selectedCourse === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCourse("all")}
            >
              All Courses
            </Button>
            {COURSE_TYPES.map((course) => (
              <Button
                key={course.value}
                variant={selectedCourse === course.value ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCourse(course.value)}
              >
                {course.icon} {course.label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Menu Items */}
      <div className="space-y-8">
        {COURSE_TYPES.map((course) => {
          const items = groupedItems[course.value];
          if (items.length === 0 && selectedCourse !== "all" && selectedCourse !== course.value) {
            return null;
          }

          return (
            <Card key={course.value} className="bg-white/80 backdrop-blur-sm border-rose-100 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="text-2xl">{course.icon}</span>
                  {course.label}
                  <Badge variant="outline">{items.length} items</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {items.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {items.map((item) => (
                      <Card 
                        key={item.id} 
                        className={`cursor-pointer transition-all ${
                          item.selected ? 'ring-2 ring-rose-300 bg-rose-50' : 'hover:shadow-md'
                        }`}
                        onClick={() => toggleSelection(item)}
                      >
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-semibold text-gray-900">{item.dish_name}</h4>
                            <div className="flex items-center gap-2">
                              <Checkbox checked={item.selected} readOnly />
                              {item.price_per_person && (
                                <Badge variant="outline">${item.price_per_person}</Badge>
                              )}
                            </div>
                          </div>
                          
                          {item.description && (
                            <p className="text-sm text-gray-600 mb-3">{item.description}</p>
                          )}
                          
                          {item.dietary_info && item.dietary_info.length > 0 && (
                            <div className="flex flex-wrap gap-1 mb-3">
                              {item.dietary_info.map((diet, index) => (
                                <Badge key={index} variant="secondary" className="text-xs">
                                  {diet.replace('_', ' ')}
                                </Badge>
                              ))}
                            </div>
                          )}
                          
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEdit(item);
                              }}
                            >
                              Edit
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <ChefHat className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No {course.label.toLowerCase()} added yet</p>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={(open) => !open && resetForm()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? 'Edit Menu Item' : 'Add Menu Item'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="course_type">Course Type</Label>
              <Select
                value={formData.course_type}
                onValueChange={(value) => setFormData({...formData, course_type: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select course type" />
                </SelectTrigger>
                <SelectContent>
                  {COURSE_TYPES.map((course) => (
                    <SelectItem key={course.value} value={course.value}>
                      {course.icon} {course.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="dish_name">Dish Name</Label>
              <Input
                id="dish_name"
                value={formData.dish_name}
                onChange={(e) => setFormData({...formData, dish_name: e.target.value})}
                placeholder="e.g., Grilled Salmon"
                required
              />
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Describe the dish..."
                rows={3}
              />
            </div>

            <div>
              <Label htmlFor="price_per_person">Price Per Person</Label>
              <Input
                id="price_per_person"
                type="number"
                min="0"
                step="0.01"
                value={formData.price_per_person}
                onChange={(e) => setFormData({...formData, price_per_person: e.target.value})}
                placeholder="0.00"
              />
            </div>

            <div>
              <Label htmlFor="supplier">Supplier</Label>
              <Select
                value={formData.supplier_id}
                onValueChange={(value) => setFormData({...formData, supplier_id: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select supplier" />
                </SelectTrigger>
                <SelectContent>
                  {suppliers.map((supplier) => (
                    <SelectItem key={supplier.id} value={supplier.id}>
                      {supplier.company_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Dietary Information</Label>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {DIETARY_OPTIONS.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={option}
                      checked={formData.dietary_info.includes(option)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setFormData({
                            ...formData,
                            dietary_info: [...formData.dietary_info, option]
                          });
                        } else {
                          setFormData({
                            ...formData,
                            dietary_info: formData.dietary_info.filter(item => item !== option)
                          });
                        }
                      }}
                    />
                    <Label htmlFor={option} className="text-sm capitalize">
                      {option.replace('_', ' ')}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="selected"
                checked={formData.selected}
                onCheckedChange={(checked) => setFormData({...formData, selected: checked})}
              />
              <Label htmlFor="selected">Include in final menu</Label>
            </div>

            <div className="flex justify-end gap-3 pt-4">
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