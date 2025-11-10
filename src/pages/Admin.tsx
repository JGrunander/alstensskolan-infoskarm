import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { LogOut, Plus, Trash2 } from "lucide-react";

interface Meal {
  id: string;
  date: string;
  meal_name: string;
  description: string | null;
}

const Admin = () => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [newMeal, setNewMeal] = useState({
    date: "",
    meal_name: "",
    description: "",
  });
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    
    if (!session) {
      navigate("/login");
      return;
    }
    
    setUser(session.user);
    setLoading(false);
    fetchMeals();
  };

  const fetchMeals = async () => {
    const { data, error } = await supabase
      .from("meals")
      .select("*")
      .order("date", { ascending: true });

    if (error) {
      toast({
        title: "Fel",
        description: "Kunde inte hämta matsedlar",
        variant: "destructive",
      });
      return;
    }

    setMeals(data || []);
  };

  const handleAddMeal = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newMeal.date || !newMeal.meal_name) {
      toast({
        title: "Fel",
        description: "Datum och måltidsnamn måste fyllas i",
        variant: "destructive",
      });
      return;
    }

    const { error } = await supabase.from("meals").upsert({
      date: newMeal.date,
      meal_name: newMeal.meal_name,
      description: newMeal.description || null,
    });

    if (error) {
      toast({
        title: "Fel",
        description: "Kunde inte spara måltid",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Sparat!",
      description: "Måltiden har lagts till",
    });

    setNewMeal({ date: "", meal_name: "", description: "" });
    fetchMeals();
  };

  const handleDeleteMeal = async (id: string) => {
    const { error } = await supabase.from("meals").delete().eq("id", id);

    if (error) {
      toast({
        title: "Fel",
        description: "Kunde inte ta bort måltid",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Borttagen!",
      description: "Måltiden har tagits bort",
    });

    fetchMeals();
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p>Laddar...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">Admin Panel</h1>
            <p className="text-muted-foreground">Hantera matsedeln</p>
          </div>
          <Button onClick={handleLogout} variant="outline">
            <LogOut className="w-4 h-4 mr-2" />
            Logga ut
          </Button>
        </div>

        <Card className="p-6 mb-8">
          <h2 className="text-2xl font-bold mb-4">Lägg till måltid</h2>
          <form onSubmit={handleAddMeal} className="space-y-4">
            <div>
              <Label htmlFor="date">Datum</Label>
              <Input
                id="date"
                type="date"
                value={newMeal.date}
                onChange={(e) => setNewMeal({ ...newMeal, date: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="meal_name">Måltidsnamn</Label>
              <Input
                id="meal_name"
                type="text"
                placeholder="T.ex. Köttbullar med potatismos"
                value={newMeal.meal_name}
                onChange={(e) => setNewMeal({ ...newMeal, meal_name: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="description">Beskrivning (valfritt)</Label>
              <Textarea
                id="description"
                placeholder="T.ex. Serveras med lingonsylt och gräddsås"
                value={newMeal.description}
                onChange={(e) => setNewMeal({ ...newMeal, description: e.target.value })}
              />
            </div>
            <Button type="submit" className="w-full">
              <Plus className="w-4 h-4 mr-2" />
              Lägg till måltid
            </Button>
          </form>
        </Card>

        <Card className="p-6">
          <h2 className="text-2xl font-bold mb-4">Befintliga måltider</h2>
          {meals.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">Inga måltider ännu</p>
          ) : (
            <div className="space-y-3">
              {meals.map((meal) => (
                <div
                  key={meal.id}
                  className="flex items-center justify-between p-4 bg-muted rounded-lg"
                >
                  <div>
                    <p className="font-semibold text-foreground">{meal.date}</p>
                    <p className="text-lg font-bold text-primary">{meal.meal_name}</p>
                    {meal.description && (
                      <p className="text-sm text-muted-foreground">{meal.description}</p>
                    )}
                  </div>
                  <Button
                    variant="destructive"
                    size="icon"
                    onClick={() => handleDeleteMeal(meal.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default Admin;
