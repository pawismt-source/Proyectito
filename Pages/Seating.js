import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users } from "lucide-react";
import SeatingChart from "../Components/seating/SeatingChart.js";

export default function Seating() {
  return (
    <div className="p-6 md:p-8 space-y-8 bg-gradient-to-br from-rose-50/30 to-pink-50/30 min-h-screen">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Seating Arrangement</h1>
        <p className="text-gray-600 mt-1">Organize your guests' seating with drag and drop</p>
      </div>

      <Card className="bg-white/80 backdrop-blur-sm border-rose-100 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5 text-rose-600" />
            Wedding Seating Chart
          </CardTitle>
        </CardHeader>
        <CardContent>
          <SeatingChart />
        </CardContent>
      </Card>
    </div>
  );
}