import Papa from 'papaparse';

export interface MenuItem {
  id: string;
  section: string;
  subcategory: string;
  name: string;
  description: string;
  price: number;
  weight: string;
  unit: string;
  photo: string;
  available: boolean;
  sort: number;
}

// Укажите здесь вашу ссылку на опубликованный CSV файл Google Таблицы
export const GOOGLE_SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTqH2H-Q4N6J8Z9C_Y3X_M6V-J1X2V_8Z1P4K9Q9G_W-T_W-Q4N6J8Z9C_Y3X_M6V/pub?output=csv"; 

const CACHE_KEY = "prokofiev_menu_cache";
const CACHE_TIME = 1000 * 60 * 5; // 5 минут

// Dummy data fallback
const FALLBACK_CSV = `id,section,subcategory,name,description,price,weight,unit,photo,available,sort
1,Кофе,Классика,Эспрессо,Плотный и насыщенный,150,30,мл,https://picsum.photos/seed/espresso/400/400,TRUE,10
2,Кофе,Классика,Капучино,Сбалансированный молочный напиток,220,250,мл,https://picsum.photos/seed/cappuccino/400/400,TRUE,20
3,Кофе,Альтернатива,Фильтр кофе,Яркий моносорт из Эфиопии,200,200,мл,https://picsum.photos/seed/filter/400/400,TRUE,30
4,Еда,,Сырники,Из фермерского творога с ягодным соусом,350,200,г,https://picsum.photos/seed/syrniki/400/400,TRUE,10
5,Еда,Завтраки,Бенедикт с лососем,Яйцо пашот на бриоши,550,250,г,https://picsum.photos/seed/benedict/400/400,TRUE,20
6,Десерты,,Круассан классический,Сливочный и хрустящий,180,90,г,https://picsum.photos/seed/croissant/400/400,TRUE,10
7,Авторские,Холодные,Бамбл,Эспрессо с апельсиновым соком и карамелью,300,300,мл,https://picsum.photos/seed/bumble/400/400,TRUE,10`;

export async function fetchMenuData(): Promise<MenuItem[]> {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      const { data, timestamp } = JSON.parse(cached);
      if (Date.now() - timestamp < CACHE_TIME) {
        return data;
      }
    }

    let csvText = FALLBACK_CSV;
    
    // Пытаемся загрузить реальные данные
    try {
        const response = await fetch(GOOGLE_SHEET_CSV_URL);
        if (response.ok) {
            csvText = await response.text();
        } else {
            console.warn("Не удалось загрузить таблицу, используются демо-данные");
        }
    } catch(e) {
         console.warn("Ошибка сети, используются демо-данные");
    }

    return new Promise((resolve, reject) => {
      Papa.parse(csvText, {
        header: true,
        skipEmptyLines: true,
        complete: (results: Papa.ParseResult<any>) => {
          const parsed = results.data.map((row: any) => ({
            id: row.id || String(Math.random()),
            section: row.section?.trim() || 'Без раздела',
            subcategory: row.subcategory?.trim() || '',
            name: row.name?.trim() || 'Без названия',
            description: row.description?.trim() || '',
            price: parseInt(row.price) || 0,
            weight: row.weight?.trim() || '',
            unit: row.unit?.trim() || '',
            photo: row.photo?.trim() || '',
            available: row.available?.toUpperCase() === 'TRUE',
            sort: parseInt(row.sort) || 999
          })).sort((a: any, b: any) => a.sort - b.sort);

          localStorage.setItem(CACHE_KEY, JSON.stringify({
            data: parsed,
            timestamp: Date.now()
          }));

          resolve(parsed);
        },
        error: (error: any) => {
          reject(error);
        }
      });
    });
  } catch (error) {
    console.error("Ошибка при получении меню:", error);
    return [];
  }
}
