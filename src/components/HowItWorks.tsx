import { UserPlus, Search, ShoppingCart, BarChart } from "lucide-react";

const steps = [
  {
    icon: UserPlus,
    number: "01",
    title: "Regístrate Gratis",
    description: "Crea tu cuenta en segundos y recibe $100,000 virtuales para comenzar"
  },
  {
    icon: Search,
    number: "02",
    title: "Explora el Mercado",
    description: "Busca acciones y ETFs, analiza gráficos y consulta precios históricos"
  },
  {
    icon: ShoppingCart,
    number: "03",
    title: "Realiza Operaciones",
    description: "Compra y vende activos. El sistema valida tu saldo y actualiza tu portafolio"
  },
  {
    icon: BarChart,
    number: "04",
    title: "Analiza Resultados",
    description: "Revisa tu rendimiento, historial de transacciones y mejora tus estrategias"
  }
];

const HowItWorks = () => {
  return (
    <section className="py-24 bg-muted/30">
      <div className="container px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            ¿Cómo Funciona?
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Comienza a practicar en 4 simples pasos
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div 
                key={index}
                className="relative"
              >
                {/* Connector line */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-12 left-[60%] w-[80%] h-0.5 bg-gradient-to-r from-primary to-accent/50" />
                )}
                
                <div className="text-center relative z-10">
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary to-accent mx-auto mb-6 flex items-center justify-center shadow-lg">
                    <Icon className="w-12 h-12 text-primary-foreground" />
                  </div>
                  <div className="text-6xl font-bold text-primary/10 mb-2">{step.number}</div>
                  <h3 className="text-xl font-bold text-foreground mb-3">{step.title}</h3>
                  <p className="text-muted-foreground">{step.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
