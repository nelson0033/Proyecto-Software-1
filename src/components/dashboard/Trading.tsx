import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Search } from "lucide-react";
import { z } from "zod";

interface FinancialInstrument {
  id: string;
  symbol: string;
  name: string;
  type: string;
  current_price: number;
}

const tradeSchema = z.object({
  quantity: z.number().positive({ message: "La cantidad debe ser mayor a 0" })
});

const Trading = () => {
  const { user } = useAuth();
  const [instruments, setInstruments] = useState<FinancialInstrument[]>([]);
  const [selectedInstrument, setSelectedInstrument] = useState<FinancialInstrument | null>(null);
  const [quantity, setQuantity] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [balance, setBalance] = useState(0);

  useEffect(() => {
    loadInstruments();
    loadBalance();
  }, [user]);

  const loadInstruments = async () => {
    const { data } = await supabase
      .from("financial_instruments")
      .select("*")
      .order("symbol");

    setInstruments(data || []);
  };

  const loadBalance = async () => {
    if (!user) return;
    
    const { data } = await supabase
      .from("virtual_accounts")
      .select("balance")
      .eq("user_id", user.id)
      .maybeSingle();

    if (data) {
      setBalance(data.balance);
    } else {
      // Si no existe la cuenta, esperar y reintentar
      setTimeout(() => loadBalance(), 1000);
    }
  };

  const filteredInstruments = instruments.filter((inst) =>
    inst.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inst.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleBuy = async () => {
    if (!selectedInstrument || !user) return;

    const parsedQuantity = parseFloat(quantity);
    const validation = tradeSchema.safeParse({ quantity: parsedQuantity });

    if (!validation.success) {
      toast.error(validation.error.errors[0].message);
      return;
    }

    const total = parsedQuantity * selectedInstrument.current_price;

    if (total > balance) {
      toast.error("Saldo insuficiente");
      return;
    }

    setLoading(true);

    try {
      // Verificar si ya existe una posición
      const { data: existingPosition } = await supabase
        .from("positions")
        .select("*")
        .eq("user_id", user.id)
        .eq("instrument_id", selectedInstrument.id)
        .maybeSingle();

      if (existingPosition) {
        // Actualizar posición existente
        const newQuantity = Number(existingPosition.quantity) + parsedQuantity;
        const newAvgPrice =
          ((Number(existingPosition.quantity) * Number(existingPosition.average_price)) +
            (parsedQuantity * selectedInstrument.current_price)) /
          newQuantity;

        await supabase
          .from("positions")
          .update({
            quantity: newQuantity,
            average_price: newAvgPrice
          })
          .eq("id", existingPosition.id);
      } else {
        // Crear nueva posición
        await supabase.from("positions").insert({
          user_id: user.id,
          instrument_id: selectedInstrument.id,
          quantity: parsedQuantity,
          average_price: selectedInstrument.current_price
        });
      }

      // Registrar transacción
      await supabase.from("transactions").insert({
        user_id: user.id,
        instrument_id: selectedInstrument.id,
        type: "buy",
        quantity: parsedQuantity,
        price: selectedInstrument.current_price,
        total: total
      });

      // Actualizar saldo
      await supabase
        .from("virtual_accounts")
        .update({ balance: balance - total })
        .eq("user_id", user.id);

      toast.success(`¡Compra exitosa! ${parsedQuantity} ${selectedInstrument.symbol}`);
      setQuantity("");
      loadBalance();
    } catch (error) {
      console.error("Error en compra:", error);
      toast.error("Error al procesar la compra");
    } finally {
      setLoading(false);
    }
  };

  const handleSell = async () => {
    if (!selectedInstrument || !user) return;

    const parsedQuantity = parseFloat(quantity);
    const validation = tradeSchema.safeParse({ quantity: parsedQuantity });

    if (!validation.success) {
      toast.error(validation.error.errors[0].message);
      return;
    }

    setLoading(true);

    try {
      // Verificar posición existente
      const { data: position } = await supabase
        .from("positions")
        .select("*")
        .eq("user_id", user.id)
        .eq("instrument_id", selectedInstrument.id)
        .single();

      if (!position) {
        toast.error("No tienes posición en este activo");
        setLoading(false);
        return;
      }

      if (Number(position.quantity) < parsedQuantity) {
        toast.error("Cantidad insuficiente para vender");
        setLoading(false);
        return;
      }

      const total = parsedQuantity * selectedInstrument.current_price;
      const newQuantity = Number(position.quantity) - parsedQuantity;

      if (newQuantity === 0) {
        // Eliminar posición si se vende todo
        await supabase.from("positions").delete().eq("id", position.id);
      } else {
        // Actualizar posición
        await supabase
          .from("positions")
          .update({ quantity: newQuantity })
          .eq("id", position.id);
      }

      // Registrar transacción
      await supabase.from("transactions").insert({
        user_id: user.id,
        instrument_id: selectedInstrument.id,
        type: "sell",
        quantity: parsedQuantity,
        price: selectedInstrument.current_price,
        total: total
      });

      // Actualizar saldo
      await supabase
        .from("virtual_accounts")
        .update({ balance: balance + total })
        .eq("user_id", user.id);

      toast.success(`¡Venta exitosa! ${parsedQuantity} ${selectedInstrument.symbol}`);
      setQuantity("");
      loadBalance();
    } catch (error) {
      console.error("Error en venta:", error);
      toast.error("Error al procesar la venta");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Lista de instrumentos */}
      <Card>
        <CardHeader>
          <CardTitle>Instrumentos Financieros</CardTitle>
          <div className="relative mt-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Buscar por símbolo o nombre..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-[500px] overflow-y-auto">
            {filteredInstruments.map((instrument) => (
              <div
                key={instrument.id}
                onClick={() => setSelectedInstrument(instrument)}
                className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                  selectedInstrument?.id === instrument.id
                    ? "bg-accent border-primary"
                    : "hover:bg-accent/50"
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{instrument.symbol}</h3>
                      <span className="text-xs px-2 py-1 bg-secondary rounded">
                        {instrument.type}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{instrument.name}</p>
                  </div>
                  <p className="font-bold">${instrument.current_price.toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Panel de trading */}
      <Card>
        <CardHeader>
          <CardTitle>Realizar Operación</CardTitle>
        </CardHeader>
        <CardContent>
          {selectedInstrument ? (
            <div className="space-y-6">
              <div className="p-4 bg-accent/20 rounded-lg">
                <h3 className="font-semibold text-lg">{selectedInstrument.symbol}</h3>
                <p className="text-sm text-muted-foreground">{selectedInstrument.name}</p>
                <p className="text-2xl font-bold mt-2">${selectedInstrument.current_price.toFixed(2)}</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="quantity">Cantidad</Label>
                <Input
                  id="quantity"
                  type="number"
                  step="0.0001"
                  min="0"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="0.00"
                />
                {quantity && (
                  <p className="text-sm text-muted-foreground">
                    Total: ${(parseFloat(quantity) * selectedInstrument.current_price).toFixed(2)}
                  </p>
                )}
              </div>

              <div className="p-3 bg-secondary/50 rounded-lg">
                <p className="text-sm font-medium">Saldo disponible</p>
                <p className="text-xl font-bold">${balance.toFixed(2)}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Button
                  onClick={handleBuy}
                  disabled={!quantity || loading}
                  className="bg-success hover:bg-success/90"
                >
                  {loading ? "Procesando..." : "Comprar"}
                </Button>
                <Button
                  onClick={handleSell}
                  disabled={!quantity || loading}
                  variant="destructive"
                >
                  {loading ? "Procesando..." : "Vender"}
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              Selecciona un instrumento para comenzar a operar
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Trading;
