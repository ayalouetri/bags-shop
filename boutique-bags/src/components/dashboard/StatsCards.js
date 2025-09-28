import React from 'react';
import { Card, CardContent } from '../ui/Card';
import { Skeleton } from '../ui/Skeleton';
import { Users, Package, ShoppingCart, DollarSign, Eye } from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, loading = false }) => {
  if (loading) {
    return (
      <Card className="hover:shadow-md transition-shadow duration-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-8 w-16" />
            </div>
            <Skeleton className="h-8 w-8 rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hover:shadow-md transition-shadow duration-200">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
          </div>
          <div className="rounded-full bg-pink-100 p-3">
            <Icon className="h-6 w-6 text-pink-600" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default function StatsCards({ stats, loading }) {
  const cards = [
    {
      title: 'Total Visitors',
      value: stats?.totalVisitors || 0,
      icon: Eye,
    },
    {
      title: 'Total Users',
      value: stats?.totalUsers || 0,
      icon: Users,
    },
    {
      title: 'Total Products',
      value: stats?.totalProducts || 0,
      icon: Package,
    },
    {
      title: 'Total Orders',
      value: stats?.totalOrders || 0,
      icon: ShoppingCart,
    },
    {
      title: 'Revenue',
      value: `$${stats?.revenue?.toFixed(2) || '0.00'}`,
      icon: DollarSign,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
      {cards.map((card, index) => (
        <StatCard
          key={index}
          title={card.title}
          value={card.value}
          icon={card.icon}
          loading={loading}
        />
      ))}
    </div>
  );
}
