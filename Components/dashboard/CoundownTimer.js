import React from 'react';
import { Card, CardContent } from "@/components/ui/card";

export default function StatsCard({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  gradient = "from-rose-400 to-pink-400",
  textColor = "text-rose-700"
}) {
  return (
    <Card className="relative overflow-hidden bg-white/80 backdrop-blur-sm border-rose-100 shadow-lg hover:shadow-xl transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">
              {title}
            </p>
            <p className={`text-3xl font-bold ${textColor}`}>
              {value}
            </p>
            {subtitle && (
              <p className="text-sm text-gray-600">
                {subtitle}
              </p>
            )}
          </div>
          <div className={`p-4 rounded-xl bg-gradient-to-r ${gradient} shadow-lg`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}