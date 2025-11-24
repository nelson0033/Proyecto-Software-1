import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { ArrowDownCircle, ArrowUpCircle } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

interface Transaction {
  id: string;
  type: string;
  quantity: number;
  price: number;
  total: number;
  created_at: string;
  financial_instruments: {
    symbol: string;
    name: string;
  };
}

const Transactions = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const loadTransactions = async () => {
      try {
        const { data } = await supabase
          .from("transactions")
          .select(`
            id,
            type,
            quantity,
            price,
            total,
            created_at,
            financial_instruments (
              symbol,
              name
            )
          `)
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        setTransactions(data || []);
      } catch (error) {
        console.error("Error cargando transacciones:", error);
      } finally {
        setLoading(false);
      }
    };

    loadTransactions();

    // Suscripción en tiempo real
    const channel = supabase
      .channel("transactions-changes")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "transactions",
          filter: `user_id=eq.${user.id}`
        },
        () => {
          loadTransactions();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  if (loading) {
    return <div className="text-center py-8">Cargando historial...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Historial de Transacciones</CardTitle>
      </CardHeader>
      <CardContent>
        {transactions.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            No hay transacciones registradas
          </p>
        ) : (
          <div className="space-y-4">
            {transactions.map((transaction) => (
              <div
                key={transaction.id}
                className="flex items-center justify-between p-4 border border-border rounded-lg"
              >
                <div className="flex items-center gap-4">
                  {transaction.type === "buy" ? (
                    <div className="w-10 h-10 rounded-full bg-success/20 flex items-center justify-center">
                      <ArrowDownCircle className="w-5 h-5 text-success" />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-destructive/20 flex items-center justify-center">
                      <ArrowUpCircle className="w-5 h-5 text-destructive" />
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">
                        {transaction.type === "buy" ? "Compra" : "Venta"}
                      </h3>
                      <span className="text-sm font-medium">
                        {transaction.financial_instruments.symbol}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {transaction.financial_instruments.name}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {format(new Date(transaction.created_at), "PPp", { locale: es })}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold">
                    {transaction.quantity.toFixed(4)} acciones
                  </p>
                  <p className="text-sm text-muted-foreground">
                    @ ${transaction.price.toFixed(2)}
                  </p>
                  <p className={`text-sm font-medium mt-1 ${
                    transaction.type === "buy" ? "text-destructive" : "text-success"
                  }`}>
                    {transaction.type === "buy" ? "-" : "+"}${transaction.total.toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default Transactions;
