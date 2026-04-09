"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { History, Calendar, Download, IndianRupee } from "lucide-react";
import { Order } from "@/lib/types/order.types";

interface PurchaseHistoryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  orders: Order[];
}

export default function PurchaseHistoryModal({
  open,
  onOpenChange,
  orders = [],
}: PurchaseHistoryModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-150">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <History className="h-5 w-5 text-orange-500" />
            Purchase History
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="h-100 pr-4">
          {orders.length === 0 ? (
            <div className="flex h-full items-center justify-center">
              <p className="text-sm text-gray-500">No purchases yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="group rounded-lg border bg-white p-4 transition-all hover:shadow-md"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">
                        {order?.course?.id}
                      </h4>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                        <span className="flex items-center gap-1 text-gray-600">
                          <Calendar className="h-3 w-3" />
                          {order.createdAt.toLocaleString()}
                        </span>
                        <span className="flex items-center gap-1 text-gray-600">
                          <IndianRupee className="h-3 w-3" />₹{order.price}
                        </span>
                        <Badge
                          variant="outline"
                          className={
                            order.status === "PAID"
                              ? "border-green-200 bg-green-50 text-green-700"
                              : "border-yellow-200 bg-yellow-50 text-yellow-700"
                          }
                        >
                          {order.status}
                        </Badge>
                      </div>
                    </div>
                    {order.receipt && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="opacity-0 transition-opacity group-hover:opacity-100"
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        <div className="mt-4 flex justify-end">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
