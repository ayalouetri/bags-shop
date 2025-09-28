import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import { Badge } from '../ui/Badge';
import { Skeleton } from '../ui/Skeleton';

const getStatusVariant = (status) => {
  switch (status.toLowerCase()) {
    case 'pending':
      return 'warning';
    case 'confirmed':
    case 'shipped':
    case 'delivered':
      return 'success';
    case 'cancelled':
      return 'destructive';
    default:
      return 'default';
  }
};

const OrderRow = ({ order, loading }) => {
  if (loading) {
    return (
      <TableRow>
        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
        <TableCell><Skeleton className="h-4 w-16" /></TableCell>
        <TableCell><Skeleton className="h-6 w-20" /></TableCell>
        <TableCell><Skeleton className="h-4 w-20" /></TableCell>
      </TableRow>
    );
  }

  return (
    <TableRow className="hover:bg-gray-50 transition-colors duration-150">
      <TableCell className="font-medium">{order.customerName}</TableCell>
      <TableCell>${order.totalAmount.toFixed(2)}</TableCell>
      <TableCell>
        <Badge variant={getStatusVariant(order.status)}>
          {order.status}
        </Badge>
      </TableCell>
      <TableCell className="text-gray-500">
        {new Date(order.createdAt).toLocaleDateString()}
      </TableCell>
    </TableRow>
  );
};

export default function LatestOrders({ orders, loading }) {
  return (
    <Card className="hover:shadow-md transition-shadow duration-200">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Latest Orders</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <OrderRow key={index} loading={true} />
              ))
            ) : orders && orders.length > 0 ? (
              orders.slice(0, 10).map((order) => (
                <OrderRow key={order._id} order={order} />
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-gray-500 py-8">
                  No orders found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
