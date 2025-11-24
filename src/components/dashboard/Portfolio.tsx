import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp, TrendingDown } from "lucide-react";

interface VirtualAccount {
  balance: number;
}

interface Position {
  id: string;
  quantity: number;
  average_price: number;
  financial_instruments: {
    symbol: string;
    name: string;
    current_price: number;
  };
}

interface HistoricalData {
  timestamp: string;
  value: number;
}

const Portfolio = () => {
  const { user } = useAuth();
  const [account, setAccount] = useState<VirtualAccount | null>(null);
  const [positions, setPositions] = useState<Position[]>([]);
  const [loading, setLoading] = useState(true);
  const [historicalData, setHistoricalData] = useState<HistoricalData[]>([]);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  // Actualizar precios automáticamente
  useEffect(() => {
    const updatePrices = async () => {
      try {
        await supabase.functions.invoke('update-prices');
        setLastUpdate(new Date());
      } catch (error) {
        console.error('Error updating prices:', error);
      }
    };

    // Actualizar precios cada 60 segundos
    const interval = setInterval(updatePrices, 60000);
    
    // Actualizar inmediatamente al cargar
    updatePrices();

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (user) {
      loadPortfolio();

      // Configurar listeners de tiempo real
      const positionsChannel = supabase
        .channel('positions-changes')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'positions',
            filter: `user_id=eq.${user.id}`
          },
          () => {
            loadPortfolio();
          }
        )
        .subscribe();

      const accountChannel = supabase
        .channel('account-changes')
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'virtual_accounts',
            filter: `user_id=eq.${user.id}`
          },
          () => {
            loadPortfolio();
          }
        )
        .subscribe();

      // Listener para cambios en precios de instrumentos
      const pricesChannel = supabase
        .channel('prices-changes')
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'financial_instruments'
          },
          () => {
            loadPortfolio();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(positionsChannel);
        supabase.removeChannel(accountChannel);
        supabase.removeChannel(pricesChannel);
      };
    }
  }, [user]);

  // Cargar datos históricos del portafolio desde la base de datos
  useEffect(() => {
    const loadHistoricalData = async () => {
      if (!user) return;

      try {
        const { data, error } = await supabase
          .from('portfolio_history')
          .select('total_value, created_at')
          .eq('user_id', user.id)
          .order('created_at', { ascending: true });

        if (error) throw error;

        if (data && data.length > 0) {
          const formattedData = data.map(item => ({
            timestamp: new Date(item.created_at).toLocaleString('es-ES', { 
              month: 'short', 
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            }),
            value: Number(item.total_value)
          }));
          setHistoricalData(formattedData);
        }
      } catch (error) {
        console.error('Error loading historical data:', error);
      }
    };

    loadHistoricalData();

    // Configurar listener para nuevos snapshots
    const historyChannel = supabase
      .channel('history-changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'portfolio_history',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          const newDataPoint: HistoricalData = {
            timestamp: new Date(payload.new.created_at).toLocaleString('es-ES', { 
              month: 'short', 
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            }),
            value: Number(payload.new.total_value)
          };
          setHistoricalData(prev => [...prev, newDataPoint]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(historyChannel);
    };
  }, [user]);

  const loadPortfolio = async () => {
    if (!user) return;

    try {
      // Cargar cuenta virtual
      const { data: accountData, error: accountError } = await supabase
        .from('virtual_accounts')
        .select('balance')
        .eq('user_id', user.id)
        .maybeSingle();

      if (accountError) throw accountError;
      
      // Si no existe la cuenta, esperar un momento y reintentar
      if (!accountData) {
        console.log('Account not found, retrying in 1 second...');
        setTimeout(() => loadPortfolio(), 1000);
        return;
      }
      
      setAccount(accountData);

      // Cargar posiciones
      const { data: positionsData, error: positionsError } = await supabase
        .from('positions')
        .select(`
          id,
          quantity,
          average_price,
          financial_instruments (
            symbol,
            name,
            current_price
          )
        `)
        .eq('user_id', user.id);

      if (positionsError) throw positionsError;
      setPositions(positionsData || []);
    } catch (error: any) {
      console.error('Error loading portfolio:', error);
      toast.error('Error al cargar el portfolio');
    } finally {
      setLoading(false);
    }
  };

  const calculateTotalValue = () => {
    return positions.reduce((sum, pos) => {
      const currentValue = pos.quantity * pos.financial_instruments.current_price;
      return sum + currentValue;
    }, 0);
  };

  const totalValue = calculateTotalValue();

  const totalReturn = totalValue - positions.reduce((sum, pos) => {
    return sum + (pos.quantity * pos.average_price);
  }, 0);

  const returnPercentage = totalValue > 0 ? (totalReturn / totalValue) * 100 : 0;

  if (loading) {
    return <div className="text-center py-8">Cargando portfolio...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Gráfico de rendimiento */}
      {historicalData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Evolución del Portfolio</span>
              <span className="text-sm text-muted-foreground">
                Última actualización: {lastUpdate.toLocaleTimeString('es-ES')}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={historicalData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis 
                  dataKey="timestamp" 
                  className="text-xs"
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                />
                <YAxis 
                  className="text-xs"
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  tickFormatter={(value) => `$${value.toLocaleString('es-ES', { maximumFractionDigits: 0 })}`}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                  formatter={(value: number) => [`$${value.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 'Valor']}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={2}
                  dot={{ fill: 'hsl(var(--primary))' }}
                  name="Valor Total"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Saldo Disponible</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${account?.balance.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Valor del Portfolio</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${totalValue.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              Retorno Total
              {totalReturn >= 0 ? (
                <TrendingUp className="h-4 w-4 text-green-500" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500" />
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${totalReturn >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              ${totalReturn.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              <span className="text-sm ml-2">
                ({returnPercentage.toFixed(2)}%)
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Inversión Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${positions.reduce((sum, pos) => sum + (pos.quantity * pos.average_price), 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Posiciones Abiertas</CardTitle>
        </CardHeader>
        <CardContent>
          {positions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No tienes posiciones abiertas. ¡Ve a Trading para comenzar!
            </div>
          ) : (
            <div className="space-y-4">
              {positions.map((position) => {
                const currentValue = position.quantity * position.financial_instruments.current_price;
                const costBasis = position.quantity * position.average_price;
                const gainLoss = currentValue - costBasis;
                const gainLossPercent = (gainLoss / costBasis) * 100;

                return (
                  <div key={position.id} className="flex justify-between items-center p-4 border border-border rounded-lg">
                    <div>
                      <div className="font-semibold">{position.financial_instruments.symbol}</div>
                      <div className="text-sm text-muted-foreground">
                        {position.financial_instruments.name}
                      </div>
                      <div className="text-sm mt-1">
                        Cantidad: {position.quantity.toFixed(4)} | 
                        Precio promedio: ${position.average_price.toFixed(2)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">
                        ${currentValue.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                      <div className={`text-sm ${gainLoss >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                        {gainLoss >= 0 ? '+' : ''}${gainLoss.toFixed(2)} ({gainLossPercent.toFixed(2)}%)
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Precio actual: ${position.financial_instruments.current_price.toFixed(2)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Portfolio;
