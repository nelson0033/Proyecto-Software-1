import { Wallet, LineChart, History, RefreshCw, Search, TrendingUp } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  {
    icon: Wallet,
    title: "Cuenta Virtual",
    description: "Comienza con $100,000 virtuales. Reinicia tu saldo cuando quieras para practicar nuevas estrategias.",
    color: "text-primary"
  },
  {
    icon: LineChart,
    title: "Portafolio en Tiempo Real",
    description: "Visualiza el valor total de tus inversiones, rendimientos y ganancias/pérdidas de cada activo.",
    color: "text-success"
  },
  {
    icon: TrendingUp,
    title: "Trading Realista",
    description: "Compra y vende acciones, ETFs y otros instrumentos con precios simulados del mercado real.",
    color: "text-accent"
  },
  {
    icon: Search,
    title: "Búsqueda de Activos",
    description: "Encuentra instrumentos financieros por símbolo (AAPL, GOOGL) con datos históricos y gráficos.",
    color: "text-chart-3"
  },
  {
    icon: History,
    title: "Historial Completo",
    description: "Revisa todas tus transacciones con filtros por fecha y tipo de instrumento para auditar tus estrategias.",
    color: "text-chart-4"
  },
  {
    icon: RefreshCw,
    title: "Simulación Continua",
    description: "El mercado se actualiza constantemente para reflejar condiciones reales de trading.",
    color: "text-chart-5"
  }
];

const Features = () => {
  return (
    <section className="py-24 bg-background">
      <div className="container px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Todo lo que Necesitas para Aprender
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Una plataforma completa de simulación diseñada para educación financiera y práctica de trading
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card 
                key={index} 
                className="border-2 hover:border-primary/50 transition-all hover:shadow-lg group"
              >
                <CardHeader>
                  <div className={`w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon className={`w-7 h-7 ${feature.color}`} />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Features;
