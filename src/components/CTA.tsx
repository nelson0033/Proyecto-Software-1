import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const CTA = () => {
  return (
    <section className="py-24 bg-gradient-to-br from-primary via-primary to-accent relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
        <div className="absolute -top-10 -right-10 w-80 h-80 bg-success rounded-full blur-3xl" />
        <div className="absolute -bottom-10 -left-10 w-80 h-80 bg-accent rounded-full blur-3xl" />
      </div>

      <div className="container px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-primary-foreground mb-6">
            ¿Listo para Comenzar tu Viaje de Inversión?
          </h2>
          <p className="text-xl text-primary-foreground/90 mb-10 max-w-2xl mx-auto">
            Únete a miles de usuarios que están aprendiendo a invertir de manera segura y efectiva
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              size="lg" 
              className="bg-success hover:bg-success/90 text-success-foreground shadow-xl hover:shadow-2xl text-lg px-10 py-7 group"
            >
              Crear Cuenta Gratis
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="border-2 border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 backdrop-blur-sm text-lg px-10 py-7"
            >
              Más Información
            </Button>
          </div>

          <div className="mt-12 flex flex-wrap justify-center gap-8 text-primary-foreground/80">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-foreground">100%</div>
              <div className="text-sm">Gratis</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-foreground">$100K</div>
              <div className="text-sm">Capital Virtual</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-foreground">∞</div>
              <div className="text-sm">Operaciones</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTA;
