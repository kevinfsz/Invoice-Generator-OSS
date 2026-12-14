import { FileText, Zap, Download } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export const FeatureBlocks = () => {
  const { t } = useI18n();
  const features = [
    {
      icon: FileText,
      title: t("features.block1.title"),
      description: t("features.block1.desc"),
    },
    {
      icon: Zap,
      title: t("features.block2.title"),
      description: t("features.block2.desc"),
    },
    {
      icon: Download,
      title: t("features.block3.title"),
      description: t("features.block3.desc"),
    },
  ];

  return (
    <section className="py-16 bg-accent">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="bg-card p-8 rounded-lg shadow-md border border-border text-center">
              <div className="w-16 h-16 mx-auto mb-6 bg-primary/10 rounded-full flex items-center justify-center">
                <feature.icon className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-4">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
