import { Button } from "@/components/ui/button";
import { TrendingUp, Shield, BarChart3 } from "lucide-react";
import heroBackground from "@/assets/hero-background.jpg";

const Hero = () => {
  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
      {/* Background with overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src={heroBackground} 
          alt="Trading dashboard background" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/95 via-primary/85 to-accent/90" />
      </div>

      {/* Floating elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-20 h-20 bg-success/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-32 h-32 bg-accent/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      {/* Content */}
      <div className="container relative z-10 px-4 py-20">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-success/20 backdrop-blur-sm border border-success/30 text-success-foreground mb-4">
            <TrendingUp className="w-4 h-4" />
            <span className="text-sm font-medium">Plataforma 100% Virtual y Segura</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold text-primary-foreground leading-tight">
            Aprende a Invertir
            <span className="block bg-gradient-to-r from-success to-accent bg-clip-text text-transparent">
              Sin Riesgos
            </span>
          </h1>

          <p className="text-xl md:text-2xl text-primary-foreground/90 max-w-2xl mx-auto leading-relaxed">
            Practica estrategias de trading con $100,000 virtuales en un mercado simulado realista. 
            Perfecto para principiantes y expertos.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-6">
            <Button size="lg" variant="default" className="bg-success hover:bg-success/90 text-success-foreground shadow-lg hover:shadow-xl transition-all text-lg px-8 py-6">
              Comenzar Ahora
            </Button>
            <Button size="lg" variant="outline" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 backdrop-blur-sm text-lg px-8 py-6">
              Ver Demo
            </Button>
          </div>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-16">
            <div className="bg-card/10 backdrop-blur-md rounded-2xl p-6 border border-primary-foreground/10 hover:border-success/30 transition-all">
              <div className="w-12 h-12 rounded-full bg-success/20 flex items-center justify-center mb-4 mx-auto">
                <TrendingUp className="w-6 h-6 text-success" />
              </div>
              <h3 className="text-lg font-semibold text-primary-foreground mb-2">Trading Realista</h3>
              <p className="text-primary-foreground/80 text-sm">
                Datos de mercado en tiempo real con gráficos profesionales
              </p>
            </div>

            <div className="bg-card/10 backdrop-blur-md rounded-2xl p-6 border border-primary-foreground/10 hover:border-success/30 transition-all">
              <div className="w-12 h-12 rounded-full bg-primary-foreground/20 flex items-center justify-center mb-4 mx-auto">
                <Shield className="w-6 h-6 text-primary-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-primary-foreground mb-2">100% Seguro</h3>
              <p className="text-primary-foreground/80 text-sm">
                Sin riesgo real. Dinero virtual para practicar sin límites
              </p>
            </div>

            <div className="bg-card/10 backdrop-blur-md rounded-2xl p-6 border border-primary-foreground/10 hover:border-success/30 transition-all">
              <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center mb-4 mx-auto">
                <BarChart3 className="w-6 h-6 text-accent" />
              </div>
              <h3 className="text-lg font-semibold text-primary-foreground mb-2">Análisis Completo</h3>
              <p className="text-primary-foreground/80 text-sm">
                Historial detallado y métricas de rendimiento
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
