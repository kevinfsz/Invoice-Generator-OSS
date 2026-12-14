import { Button } from "@/components/ui/button";
import { Facebook, Linkedin, Twitter, MessageCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export const SocialShare = () => {
  const { t } = useI18n();
  const shareUrl = encodeURIComponent(window.location.origin + window.location.pathname);
  const shareText = encodeURIComponent(t("social.shareText"));

  const shareLinks = [
    {
      name: t("social.facebook") || "Facebook",
      icon: Facebook,
      url: `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`,
      color: "hover:bg-blue-600",
    },
    {
      name: t("social.linkedin") || "LinkedIn",
      icon: Linkedin,
      url: `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`,
      color: "hover:bg-blue-700",
    },
    {
      name: t("social.twitter") || "Twitter",
      icon: Twitter,
      url: `https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareText}`,
      color: "hover:bg-sky-500",
    },
    {
      name: t("social.whatsapp") || "WhatsApp",
      icon: MessageCircle,
      url: `https://wa.me/?text=${shareText}%20${shareUrl}`,
      color: "hover:bg-green-600",
    },
  ];

  const handleShare = (url: string) => {
    window.open(url, "_blank", "width=600,height=400");
  };

  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-2xl md:text-3xl font-bold mb-4">{t("social.title")}</h2>
        <p className="text-muted-foreground mb-8">{t("social.description")}</p>
        <div className="flex justify-center gap-4 flex-wrap">
          {shareLinks.map((link) => (
            <Button
              key={link.name}
              variant="outline"
              onClick={() => handleShare(link.url)}
              className={`${link.color} hover:text-white transition-colors`}
            >
              <link.icon className="w-4 h-4 mr-2" />
              {link.name}
            </Button>
          ))}
        </div>
      </div>
    </section>
  );
};
