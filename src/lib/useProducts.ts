import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Product } from '@/lib/types';

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data, error: err } = await supabase
        .from('products')
        .select('*')
        .order('brand')
        .order('price_eur');
      if (err) setError('Could not load the product catalogue.');
      else setProducts((data as Product[]) ?? []);
      setLoading(false);
    })();
  }, []);

  return { products, loading, error };
}
