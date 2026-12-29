# Genera los archivos de datos del dashboard "Tarjeta BBVA — Casa vs Fiorela".
# Grupos: Casa (lo cubre Rubén), Fiorela (personal), Préstamos (familia/otros, se reembolsa), Por asignar.
import json, os

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")
os.makedirs(OUT, exist_ok=True)

C1 = "2026-11"  # facturación 11/10–10/11, pago 07/12
C2 = "2026-12"  # facturación 11/11–10/12 (cerrada el 10/12, esperando estado de cuenta)
C3 = "2027-01"  # facturación 11/12–10/01 (en curso)

# fecha, comercio, detalle, grupo, persona, categoria, moneda, cargo, puntos, estado, ciclo, nota
M = [
 ("2026-10-10","YAMAKAWA CEVICHERIA NIKKE","Restaurante","Casa","","Restaurantes / delivery","PEN",90.50,0,"Facturado",C1,""),
 ("2026-10-10","E WONG GARDENIAS","Supermercado","Casa","","Supermercado","PEN",43.10,0,"Facturado",C1,""),
 ("2026-10-15","EBN CANVA","Suscripción Canva","Fiorela","","Suscripciones","PEN",28.00,0,"Facturado",C1,""),
 ("2026-10-15","EBN PRIME VIDEO","Prime Video","Casa","","Suscripciones","PEN",25.90,0,"Facturado",C1,""),
 ("2026-10-16","MFA440 APURIMAC","Farmacia","Casa","","Salud / farmacia","PEN",67.10,0,"Facturado",C1,""),
 ("2026-10-17","SUPER TOTAL EIRL II","Equipamiento hogar","Fiorela","","Equipamiento del hogar","PEN",53.70,0,"Facturado",C1,""),
 ("2026-10-18","REPRESENTACIONES SABA S.A","Por identificar","Fiorela","","Por identificar","PEN",69.90,0,"Facturado",C1,"Falta saber qué fue"),
 ("2026-10-18","OPENPAY DE UN SOL A MA","Por identificar","Fiorela","","Por identificar","PEN",47.30,0,"Facturado",C1,"Falta saber qué fue"),
 ("2026-10-19","EBN SPOTIFY","Spotify","Casa","","Suscripciones","PEN",32.90,0,"Facturado",C1,""),
 ("2026-10-20","SHEIN.COM","Ropa","Fiorela","","Ropa y accesorios","USD",32.31,0,"Facturado",C1,""),
 ("2026-10-20","PYU PCHUJOY","Suscripción / servicio","Casa","","Suscripciones","PEN",99.00,0,"Facturado",C1,""),
 ("2026-10-20","AUNA ONCO ONLINE 3","Seguro (cargo 1)","Casa","","Seguros","PEN",169.01,0,"Facturado",C1,""),
 ("2026-10-20","AUNA ONCO ONLINE 3","Seguro (cargo 2)","Casa","","Seguros","PEN",169.01,0,"Facturado",C1,""),
 ("2026-10-20","APPLE.COM BILL","Apple","Fiorela","","Suscripciones","USD",5.38,0,"Facturado",C1,""),
 ("2026-10-21","MFA570 APURIMAC II","Farmacia","Fiorela","","Salud / farmacia","PEN",156.00,156.00,"Facturado",C1,"Pagado con puntos"),
 ("2026-10-22","LATAM AIRLIN","Pasaje aéreo (1)","Fiorela","","Viajes","USD",86.05,0,"Facturado",C1,""),
 ("2026-10-26","IZI FLORENCIA Y FORTUNATA","Café en grano (regalo Rubén)","Fiorela","","Regalos","PEN",60.00,0,"Facturado",C1,""),
 ("2026-10-26","PIZZERIA CHEZ MAGGY","Cena Cusco","Fiorela","","Restaurantes / delivery","PEN",43.00,0,"Facturado",C1,""),
 ("2026-10-26","ZONA REGISTRAL N X","SUNARP (papá)","Préstamos","Papá","Trámites","PEN",731.50,0,"Facturado",C1,"Reembolsado y abonado 05/11"),
 ("2026-10-26","MICAELA RESTO BAR","Restaurante","Fiorela","","Restaurantes / delivery","PEN",12.00,12.00,"Facturado",C1,"Pagado con puntos"),
 ("2026-10-26","COSTA DEL SOL RAMADA CUSC","Almuerzo","Fiorela","","Restaurantes / delivery","PEN",49.00,0,"Facturado",C1,""),
 ("2026-10-27","COMPANIA FOOD RETAIL","Supermercado","Casa","","Supermercado","PEN",213.03,0,"Facturado",C1,""),
 ("2026-10-27","APPLE.COM BILL","Apple","Fiorela","","Suscripciones","USD",2.54,0,"Facturado",C1,""),
 ("2026-10-28","DLC UBER RIDES","Taxi","Fiorela","","Taxis / transporte","PEN",19.90,0,"Facturado",C1,""),
 ("2026-10-28","APPLE.COM BILL","Apple","Fiorela","","Suscripciones","USD",17.27,0,"Facturado",C1,""),
 ("2026-10-29","MDOPAGO FREEPASS","Aire acondicionado depa","Casa","","Equipamiento del hogar","PEN",3199.00,0,"Facturado",C1,""),
 ("2026-10-29","RAPPI SAC","Delivery","Casa","","Restaurantes / delivery","PEN",28.52,0,"Facturado",C1,""),
 ("2026-10-29","DLC UBER RIDES","Uber","Por asignar","","Taxis / transporte","PEN",6.60,6.60,"Facturado",C1,"Pagado con puntos"),
 ("2026-10-30","COMPANIA FOOD RETAIL","Supermercado","Casa","","Supermercado","PEN",192.58,0,"Facturado",C1,""),
 ("2026-10-31","OPENAI CHATGPT SUBSCR","ChatGPT","Casa","","Suscripciones","USD",23.60,0,"Facturado",C1,""),
 ("2026-11-01","LIMA CC JOCKEY PLAZA","Politos básicos Topitop","Fiorela","","Ropa y accesorios","PEN",60.59,0,"Facturado",C1,""),
 ("2026-11-01","MFA036 CAMINOS DEL INCA","Farmacia","Fiorela","","Salud / farmacia","PEN",49.40,0,"Facturado",C1,""),
 ("2026-11-01","FALABELLA JOCKEY PLAZA","3 politos","Fiorela","","Ropa y accesorios","PEN",149.70,0,"Facturado",C1,""),
 ("2026-11-01","H&M JOCKEY PLAZA","2 blusas de lino","Fiorela","","Ropa y accesorios","PEN",159.90,0,"Facturado",C1,""),
 ("2026-11-03","108 PVEA AYACUCHO","Supermercado","Casa","","Supermercado","PEN",49.16,0,"Facturado",C1,""),
 ("2026-11-03","APPLE.COM BILL","Apple","Fiorela","","Suscripciones","USD",3.27,0,"Facturado",C1,""),
 ("2026-11-05","ECM NETFLIX","Netflix","Casa","","Suscripciones","PEN",58.90,0,"Facturado",C1,""),
 ("2026-11-05","SANICENTER","Remodelación casa mamá","Préstamos","Mamá","Remodelación (familia)","PEN",2034.00,0,"Facturado",C1,"Reembolsado y abonado 07/12"),
 ("2026-11-05","LATAM AIRLIN","Pasaje aéreo (2)","Fiorela","","Viajes","USD",155.58,0,"Facturado",C1,""),
 ("2026-11-05","PACIFICO AUTO","Seguro auto (tarjeta adicional •1253)","Casa","","Seguros","USD",97.49,0,"Facturado",C1,""),
 ("2026-11-07","MICROSOFT","Microsoft","Fiorela","","Suscripciones","USD",14.70,0,"Facturado",C1,""),
 ("2026-11-09","DLC RAPPI PERU","Delivery","Casa","","Restaurantes / delivery","PEN",57.52,0,"Facturado",C1,""),
 ("2026-11-09","DLC RAPPI PRO","Rappi Pro","Casa","","Restaurantes / delivery","PEN",17.90,0,"Facturado",C1,""),
 ("2026-11-10","SEGURO DE DESGRAVAMEN","Cargo del banco","Casa","","Cargos del banco","PEN",20.00,0,"Facturado",C1,"Cobro mensual BBVA"),
 # --- ciclo 11/11–10/12 (estado de cuenta del 10/12, vence 05/01)
 ("2026-11-10","CANJE PREMIOS APP","Entradas de cine (canje Bonus + S/15)","Casa","","Entretenimiento","PEN",15.00,0,"Facturado",C2,"Canje Bonus del 10/11 (80 pts + S/15). Salió después del cierre anterior"),
 ("2026-11-11","DP *TOTTUS APP","Supermercado","Casa","","Supermercado","PEN",103.55,0,"Facturado",C2,"Asignado como el mes pasado; confírmalo"),
 ("2026-11-11","COMPANIA FOOD RETAIL","Supermercado","Casa","","Supermercado","PEN",60.96,0,"Facturado",C2,"Asignado como el mes pasado; confírmalo"),
 ("2026-11-12","DP *TOTTUS APP","Devolución","Casa","","Supermercado","PEN",-3.90,0,"Facturado",C2,"Devolución"),
 ("2026-11-12","DP *TOTTUS APP","Devolución","Casa","","Supermercado","PEN",-0.58,0,"Facturado",C2,"Devolución"),
 ("2026-11-13","ARUMA MALL DEL SUR","Cuidado personal","Fiorela","","Cuidado personal","PEN",45.80,0,"Facturado",C2,"Asignado como el mes pasado; confírmalo"),
 ("2026-11-15","EBN CANVA","Suscripción Canva","Fiorela","","Suscripciones","PEN",28.00,0,"Facturado",C2,""),
 ("2026-11-15","EBN PRIME VIDEO","Prime Video","Casa","","Suscripciones","PEN",25.90,0,"Facturado",C2,""),
 ("2026-11-15","MDOPAGO MODA","Ropa","Fiorela","","Ropa y accesorios","PEN",145.73,0,"Facturado",C2,"Asignado como el mes pasado; confírmalo"),
 ("2026-11-18","AGORA SHOP COMPANIA","Supermercado","Casa","","Supermercado","PEN",164.89,0,"Facturado",C2,""),
 ("2026-11-18","AUNA ONCO ONLINE 1","Seguro","Casa","","Seguros","PEN",169.01,0,"Facturado",C2,""),
 ("2026-11-18","AUNA ONCO ONLINE 4","Seguro","Casa","","Seguros","PEN",169.01,0,"Facturado",C2,""),
 ("2026-11-18","SHEIN.COM","Ropa","Fiorela","","Ropa y accesorios","USD",40.49,0,"Facturado",C2,""),
 ("2026-11-19","TEMU","Compras Temu","Fiorela","","Compras online","USD",20.12,0,"Facturado",C2,""),
 ("2026-11-19","EBN SPOTIFY","Spotify","Casa","","Suscripciones","PEN",32.90,0,"Facturado",C2,""),
 ("2026-11-20","DOCKERS JOCKEY PLAZA","Regalo de cumpleaños para papá (polo y pantalón)","Fiorela","","Regalos","PEN",321.00,0,"Facturado",C2,"Ya abonado S/321 el 20/11"),
 ("2026-11-20","COBRO PRIORITY PASS","Sala VIP aeropuerto, viaje a Cusco (2 personas)","Casa","","Viajes","USD",64.00,0,"Facturado",C2,"Tarjeta adicional •1253. Salas VIP nacionales cuestan US$32 por persona"),
 ("2026-11-21","DLC UBER RIDES","Taxi","Casa","","Taxis / transporte","PEN",12.20,0,"Facturado",C2,""),
 ("2026-11-23","MP LAPURITA","Compras para la casa","Casa","","Artículos para el hogar","PEN",178.27,0,"Facturado",C2,""),
 ("2026-11-23","RAPPI SAC","Delivery","Casa","","Restaurantes / delivery","PEN",68.52,0,"Facturado",C2,"Asignado como el mes pasado; confírmalo"),
 ("2026-11-23","DLC RAPPI PERU","Delivery","Casa","","Restaurantes / delivery","PEN",3.00,0,"Facturado",C2,"Asignado como el mes pasado; confírmalo"),
 ("2026-11-24","MULTITOP","Compras para la casa","Casa","","Artículos para el hogar","PEN",17.00,0,"Facturado",C2,""),
 ("2026-11-25","APPLE.COM BILL","Apple","Fiorela","","Suscripciones","USD",2.50,0,"Facturado",C2,""),
 ("2026-11-26","IZI TEALISS EIRL","Peluquería (Zoho Salon)","Fiorela","","Cuidado personal","PEN",419.90,0,"Facturado",C2,""),
 ("2026-11-26","ESTACION KIO","Gasolina (mamá)","Préstamos","Mamá","Transporte / combustible","PEN",143.39,0,"Facturado",C2,"Reembolsado y abonado 26/11"),
 ("2026-11-26","TOTTUS PUNTA HERMOSA","Bandejas (mamá)","Préstamos","Mamá","Artículos para el hogar","PEN",59.80,0,"Facturado",C2,"Reembolsado y abonado 26/11"),
 ("2026-11-26","TOTTUS PUNTA HERMOSA","Compra para la casa","Casa","","Artículos para el hogar","PEN",59.80,0,"Facturado",C2,"Mismo monto que las bandejas de mamá, pero es otra compra"),
 ("2026-11-27","RAPPI SAC","Delivery","Casa","","Restaurantes / delivery","PEN",28.52,0,"Facturado",C2,"Asignado como el mes pasado; confírmalo"),
 ("2026-11-27","DLC UBER RIDES","Taxi","Casa","","Taxis / transporte","PEN",10.90,0,"Facturado",C2,""),
 ("2026-11-28","DLC UBER RIDES","Taxi","Casa","","Taxis / transporte","PEN",19.90,19.90,"Facturado",C2,"Pagado con 736 puntos el 07/12 (op. 00013582). Confirmado en el estado del 10/12"),
 ("2026-11-29","PRODUCTOSQUIMICOSPE","Productos químicos (mitad casa)","Casa","","Artículos para el hogar","PEN",87.10,0,"Facturado",C2,"Cargo total S/174.20, mitad y mitad con mamá"),
 ("2026-11-29","PRODUCTOSQUIMICOSPE","Productos químicos (mitad mamá)","Préstamos","Mamá","Artículos para el hogar","PEN",87.10,0,"Facturado",C2,"Mamá ya te depositó (BCP); falta abonarlo a la tarjeta"),
 ("2026-11-30","MDOPAGO FREEPASS","Licuadora regalo (tu parte)","Fiorela","","Regalos","PEN",74.75,0,"Facturado",C2,"Regalo entre 4"),
 ("2026-11-30","MDOPAGO FREEPASS","Licuadora regalo (parte de otros 3)","Préstamos","Regalo licuadora","Regalos","PEN",224.25,0,"Facturado",C2,"Los 3 ya pagaron"),
 ("2026-11-30","OPENAI CHATGPT SUBSCR","ChatGPT","Casa","","Suscripciones","USD",23.60,0,"Facturado",C2,""),
 ("2026-12-01","AGORA SHOP COMPANIA","Supermercado","Casa","","Supermercado","PEN",24.40,0,"Facturado",C2,""),
 ("2026-12-01","DLC UBER RIDES","Taxi","Casa","","Taxis / transporte","PEN",15.00,15.00,"Facturado",C2,"Pagado con 555 puntos el 07/12 (op. 00012638). Confirmado en el estado del 10/12"),
 ("2026-12-01","DLC UBER RIDES","Taxi","Casa","","Taxis / transporte","PEN",13.80,13.80,"Facturado",C2,"Pagado con puntos el 07/12 (figura en el estado del 10/12)"),
 ("2026-12-01","DLC RAPPI PERU","Delivery","Casa","","Restaurantes / delivery","PEN",57.52,0,"Facturado",C2,"Asignado como el mes pasado; confírmalo"),
 ("2026-12-01","RAPYD UBER","Taxi","Casa","","Taxis / transporte","PEN",9.40,0,"Facturado",C2,""),
 ("2026-12-02","DLC RAPPI PERU","Delivery","Casa","","Restaurantes / delivery","PEN",57.52,0,"Facturado",C2,"Asignado como el mes pasado; confírmalo"),
 ("2026-12-03","ASIA MARKET","Supermercado","Casa","","Supermercado","PEN",38.90,0,"Facturado",C2,"Asignado como el mes pasado; confírmalo"),
 ("2026-12-03","DLC UBER RIDES","Taxi","Casa","","Taxis / transporte","PEN",6.70,0,"Facturado",C2,""),
 ("2026-12-03","DISP.TRAVEL PAYMENT","Crucero Royal Caribbean (mitad de Rubén)","Casa","","Viajes","USD",604.29,0,"Facturado",C2,"Cargo total US$4,120.74 (3 cabinas). Cabina 9251 de la pareja US$1,208.58, mitad y mitad"),
 ("2026-12-03","DISP.TRAVEL PAYMENT","Crucero Royal Caribbean (tu mitad)","Fiorela","","Viajes","USD",604.29,0,"Facturado",C2,"Cabina 9251 de la pareja US$1,208.58, mitad y mitad"),
 ("2026-12-03","DISP.TRAVEL PAYMENT","Crucero Royal Caribbean","Préstamos","Javier y Meche","Viajes","USD",1703.58,0,"Facturado",C2,"Cabina 9256. Te lo deben tus papás"),
 ("2026-12-03","DISP.TRAVEL PAYMENT","Crucero Royal Caribbean","Préstamos","Rosarela y Robert","Viajes","USD",1208.58,0,"Facturado",C2,"Cabina 9253"),
 ("2026-12-04","APPLE.COM BILL","Apple","Fiorela","","Suscripciones","USD",3.27,0,"Facturado",C2,""),
 ("2026-12-05","NETFLIX.COM","Netflix (ahora en dólares)","Casa","","Suscripciones","USD",17.48,0,"Facturado",C2,""),
 ("2026-12-07","MICROSOFT","Microsoft","Fiorela","","Suscripciones","USD",14.70,14.70,"Facturado",C2,"Pagado con 1,955 puntos el 07/12 (op. 00010806). Confirmado en el estado del 10/12"),
 ("2026-12-08","TEMU","Compras Temu","Fiorela","","Compras online","USD",25.19,0,"Facturado",C2,"Asignado como el Temu anterior; confírmalo"),
 ("2026-12-08","TEMU","Compras Temu","Fiorela","","Compras online","USD",6.73,0,"Facturado",C2,"Asignado como el Temu anterior; confírmalo"),
 ("2026-12-09","DLC RAPPI PRO","Rappi Pro","Casa","","Restaurantes / delivery","PEN",17.90,0,"Facturado",C2,""),
 ("2026-12-09","PACIFICO AUTO","Seguro auto (tarjeta adicional •1253)","Casa","","Seguros","USD",82.95,0,"Facturado",C2,""),
 ("2026-12-10","SEGURO DE DESGRAVAMEN","Cargo del banco","Casa","","Cargos del banco","PEN",20.00,0,"Facturado",C2,"Cobro mensual BBVA"),
 # --- ciclo 11/12–10/01
 ("2026-12-12","PATIO PANORAMA","Dollarcity: palo de escoba, alfombra de baño, guantes, quitasarro y más","Casa","","Artículos para el hogar","PEN",139.40,0,"Por facturar",C3,"Aviso BBVA 12/12, 3:04 p.m. Falta la boleta con la lista completa y precios"),
 ("2026-12-13","BOOKING.COM","Casa en Miami 31/12–04/01 (mitad de Rubén)","Casa","","Viajes","USD",215.45,0,"Por facturar",C3,"Reserva Booking 5940851225, Opa-locka (Miami), 31/12–04/01, 6 personas. Total US$1,292.72 dividido en 3. Cobrado completo el 14/12 (app BBVA: BOOKING.COM US$1,292.72)"),
 ("2026-12-13","BOOKING.COM","Casa en Miami 31/12–04/01 (tu mitad)","Fiorela","","Viajes","USD",215.45,0,"Por facturar",C3,"Tercio de la pareja US$430.90, mitad y mitad"),
 ("2026-12-13","BOOKING.COM","Casa en Miami 31/12–04/01","Préstamos","Javier y Meche","Viajes","USD",430.91,0,"Por facturar",C3,"Un tercio del alojamiento. Te lo deben tus papás"),
 ("2026-12-13","BOOKING.COM","Casa en Miami 31/12–04/01","Préstamos","Rosarela y Robert","Viajes","USD",430.91,0,"Por facturar",C3,"Un tercio del alojamiento"),
 ("2026-12-16","AIRBNB","Alojamiento Miami 08/01–12/01 (mitad de Rubén)","Casa","","Viajes","USD",242.04,0,"Por facturar",C3,"Airbnb código HM3J3M4ZSF, Miami 08/01–12/01, 6 viajeros. El recibo decía S/4,898.09 pero BBVA lo cobró en dólares: US$1,452.23 (app, 16/12). Dividido en 3; tercio de la pareja US$484.07, mitad y mitad"),
 ("2026-12-16","AIRBNB","Alojamiento Miami 08/01–12/01 (tu mitad)","Fiorela","","Viajes","USD",242.03,0,"Por facturar",C3,"Tercio de la pareja US$484.07, mitad y mitad"),
 ("2026-12-16","AIRBNB","Alojamiento Miami 08/01–12/01","Préstamos","Javier y Meche","Viajes","USD",484.08,0,"Por facturar",C3,"Un tercio del Airbnb (cobrado en dólares). Te lo deben tus papás"),
 ("2026-12-16","AIRBNB","Alojamiento Miami 08/01–12/01","Préstamos","Rosarela y Robert","Viajes","USD",484.08,0,"Por facturar",C3,"Un tercio del Airbnb (cobrado en dólares)"),
 ("2026-12-15","ROYAL CARIBBEAN","Crucero: paquete de refrescos clásico (2 adultos)","Casa","","Viajes","USD",141.44,0,"Por facturar",C3,"US$119.92 + US$21.52 de propinas (15% de descuento pre-crucero). Lo paga Rubén. Confirmado en la app (RCCL APPLEPAY US$141.44, 15/12)"),
 ("2026-12-15","ROYAL CARIBBEAN","Crucero: paquete de refrescos para mamá y papá (2)","Préstamos","Javier y Meche","Viajes","USD",141.44,0,"Por facturar",C3,"Compra de 3 paquetes por US$212.16 (US$70.72 c/u, incluye propinas y 15% de descuento). Confirmado en la app (RCCL APPLEPAY US$212.16, 15/12)"),
 ("2026-12-15","ROYAL CARIBBEAN","Crucero: paquete de refrescos para Robert (1)","Préstamos","Rosarela y Robert","Viajes","USD",70.72,0,"Por facturar",C3,"Parte de la compra de 3 paquetes por US$212.16"),
 ("2026-12-18","AMAZON (TRAILIKE)","Silla de ruedas eléctrica de fibra de carbono (papá)","Préstamos","Papá","Compras online","USD",597.98,0,"Por facturar",C3,"Pedido Amazon 112-4252215-0269017 del 18/12 por US$597.98 (producto US$599.99 + envío US$99.99 − promoción US$102.00). Mientras estaba en proceso figuraba en soles (S/2,142.29); al 23/12 la app lo muestra cobrado en dólares: AMAZON MKTPL US$597.98"),
 ("2026-12-11","DLC RAPPI PERU","Delivery","Casa","","Restaurantes / delivery","PEN",4.40,0,"Por facturar",C3,"Visto en la app BBVA el 18/12"),
 ("2026-12-11","DLC UBER RIDES","Taxi","Casa","","Taxis / transporte","PEN",23.50,23.50,"Por facturar",C3,"Pagado con 870 puntos el 14/12 (op. 00793326). En la app ya figura PAGA CON PUNTOS S/ -23.50"),
 ("2026-12-12","TOTTUS JPLZA SCO","Supermercado","Casa","","Supermercado","PEN",67.90,0,"Por facturar",C3,"Asignado a Casa por ser supermercado; confírmalo"),
 ("2026-12-15","TEMU","Compras Temu","Fiorela","","Compras online","USD",9.63,0,"Por facturar",C3,"Asignado como los Temu anteriores; confírmalo"),
 ("2026-12-15","EBN PRIME VIDEO","Prime Video","Casa","","Suscripciones","PEN",25.90,0,"Por facturar",C3,""),
 ("2026-12-15","EBN CANVA","Suscripción Canva","Fiorela","","Suscripciones","PEN",28.00,0,"Por facturar",C3,""),
 ("2026-12-17","MDOPAGO FREEPASS","Por identificar","Por asignar","","Por identificar","PEN",85.00,0,"Por facturar",C3,"Pendiente en la app (17/12). Falta saber qué fue"),
 ("2026-12-18","AUNA ONCO ONLINE 1","Seguro","Casa","","Seguros","PEN",169.01,0,"Por facturar",C3,"En la app desde el 18/12 (antes figuraba como AUNA ONCO ONLINE 6300)"),
 ("2026-12-18","AUNA ONCO ONLINE 3","Seguro","Casa","","Seguros","PEN",169.01,0,"Por facturar",C3,"Segundo cargo de Auna del 18/12, visto en la app el 29/12 (cada mes salen dos)"),
 ("2026-12-19","EBN SPOTIFY","Spotify","Casa","","Suscripciones","PEN",32.90,0,"Por facturar",C3,"Visto en la app el 29/12"),
 ("2026-12-23","DLC PEDIDOSYA FOOD","Delivery PedidosYa","Casa","","Restaurantes / delivery","PEN",60.60,0,"Por facturar",C3,"Visto en la app el 29/12. Asignado a Casa como los otros delivery; confírmalo"),
 ("2026-12-21","SODIMAC CAÑETE","Sodimac Cañete: limpieza, insecticidas, timbre y otros (mamá)","Préstamos","Mamá","Artículos para el hogar","PEN",246.50,0,"Por facturar",C3,"Boleta B813-00009164 del 21/12, 10:29 a.m. Total S/413.00, dividido: mamá S/246.50 y hermana S/166.50. Parte de mamá (alquiler playa): Papel higiénico doble hoja 8 rollos S/17.90; limpiaparabrisas 1 gl S/22.90; bolsas de basura 200 L x10 S/14.90; adhesivo de contacto Solditac 30 ml S/7.50; pegamento instantáneo Triz 3 g S/7.50; Raid aerosol zancudos 400 ml 1 x S/28.90; líquido mata cucarachas S/16.00; espátula de silicona mango de madera S/13.90; interruptor conmutador simple S/11.50; pastillas Raid insectos voladores 1 x S/22.90; lavavajilla Ayudín 1.2 L S/19.90; timbre inalámbrico 1 pulsador S/36.90; cuerda de algodón N°42 26 m S/8.90; esponjas Scotch-Brite x6 S/16.90"),
 ("2026-12-21","LIDERMAN PARQUE C","Liderman Parque C (mamá)","Préstamos","Mamá","Transporte / combustible","PEN",3.00,0,"Por facturar",C3,"Aviso BBVA 21/12, 10:36 a.m."),
 ("2026-12-14","DLC RAPPI PERU","Pedido Rappi","Casa","","Restaurantes / delivery","PEN",51.80,0,"Por facturar",C3,"Rubén te depositó S/52 por Yape el 14/12"),
 ("2026-12-12","037 PVEA JOCKEY","Plaza Vea: shampoo, acondicionador, crema de peinar, pañuelos y tampones","Fiorela","","Cuidado personal","PEN",74.40,0,"Por facturar",C3,"Aviso BBVA 12/12, 4:02 p.m."),
 ("2026-12-21","SODIMAC CAÑETE","Sodimac Cañete: insecticidas Raid (hermana)","Préstamos","Hermana","Artículos para el hogar","PEN",166.50,0,"Por facturar",C3,"Parte de la boleta B813-00009164 (total S/413.00). Raid aerosol zancudos 400 ml 1 x S/28.90; Raid aerosol acción total 2 x S/45.90 = S/91.80; pastillas Raid insectos voladores 2 x S/22.90 = S/45.80. Tu hermana ya te pagó S/166.50 (Yape a tu BCP, 23/12, op. 20081947); falta abonarlo a la tarjeta"),
 ("2026-12-21","ASSIST CARD","Seguro de viaje Assist Card (parte de Rubén)","Casa","","Viajes","PEN",860.80,0,"Por facturar",C3,"Boleta Assist Card BB13-0174876 del 21/12: 3 seguros anuales (365 días) de S/860.80 c/u (S/69.56 + S/791.24), voucher de Rubén 51010104953. Total boleta S/2,582.40; la web cobró S/2,582.41 (importe en USD 742.50), 1 cuota. Confirmado en la app el 23/12: cobrado en soles (MP*ASSISTCARDVOUCH S/2,582.41)"),
 ("2026-12-21","ASSIST CARD","Seguro de viaje Assist Card (tu parte)","Fiorela","","Viajes","PEN",860.81,0,"Por facturar",C3,"Tu seguro anual, voucher 51010104952 (boleta BB13-0174876, S/860.80; el céntimo de más es el redondeo del cobro)"),
 ("2026-12-21","ASSIST CARD","Seguro de viaje Assist Card (mamá)","Préstamos","Javier y Meche","Viajes","PEN",860.80,0,"Por facturar",C3,"Seguro anual de Victoria Mercedes Rodríguez Palomino, voucher 51010104951 (boleta BB13-0174876). Lo pagan papá y mamá"),
 ("2026-12-21","IZI QUIET TRAVEL","Seguro de viaje Assist Card (papá)","Préstamos","Javier y Meche","Viajes","USD",390.00,0,"Por facturar",C3,"Seguro de viaje de Javier Triveño Pinto comprado en quiet-travel.com el 21/12, 11:16 p.m.: US$390.00 sin cuotas, autorización 325903. Lo pagan papá y mamá"),
 ("2026-12-23","PERFUMERIA EDALSE","Perfumería Edalse: compras personales","Fiorela","","Cuidado personal","PEN",48.20,0,"Por facturar",C3,"Aviso BBVA 23/12, 4:18 p.m. Cargo total S/58.70: S/48.20 tuyo y S/10.50 de hisopos para la casa"),
 ("2026-12-23","PERFUMERIA EDALSE","Perfumería Edalse: hisopos","Casa","","Artículos para el hogar","PEN",10.50,0,"Por facturar",C3,"Parte del cargo de S/58.70 del 23/12"),
 ("2026-12-24","FALABELLA JOCKEY PLAZA","Regalo del intercambio","Fiorela","","Regalos","PEN",130.69,130.69,"Por facturar",C3,"Apple Pay 24/12. Pagado con 4,836 puntos el 29/12, 6:31 a.m. (op. 00064084)"),
 ("2026-12-27","DLC RAPPI PERU","Delivery","Casa","","Restaurantes / delivery","PEN",57.52,0,"Por facturar",C3,"Visto en la app BBVA el 29/12. Asignado como los Rappi anteriores; confírmalo"),
 ("2026-12-27","TEMU","Compras Temu","Fiorela","","Compras online","USD",0.44,0,"Por facturar",C3,"Visto en la app BBVA el 29/12. Asignado como los Temu anteriores; confírmalo"),
 ("2026-12-28","DLC UBER RIDES","Taxi","Casa","","Taxis / transporte","PEN",19.90,0,"Por facturar",C3,"Pendiente en la app (29/12). Asignado como los Uber anteriores; confírmalo"),
 ("2026-12-29","DRIVEA RENT A CAR","Auto en Miami 31/12–04/01: reserva (mitad de Rubén)","Casa","","Viajes","USD",8.63,0,"Por facturar",C3,"Reserva MIA-04667, pago #8398 del 29/12 (Visa) por US$51.76: pago de la reserva, dividido entre 3 parejas. Auto 31/12–04/01, total US$747.16; falta cobrar US$695.40. Tercio de la pareja US$17.26, mitad y mitad"),
 ("2026-12-29","DRIVEA RENT A CAR","Auto en Miami 31/12–04/01: reserva (tu mitad)","Fiorela","","Viajes","USD",8.63,0,"Por facturar",C3,"Tercio de la pareja US$17.26, mitad y mitad"),
 ("2026-12-29","DRIVEA RENT A CAR","Auto en Miami 31/12–04/01: reserva","Préstamos","Javier y Meche","Viajes","USD",17.25,0,"Por facturar",C3,"Un tercio del pago de reserva. Te lo deben tus papás"),
 ("2026-12-29","DRIVEA RENT A CAR","Auto en Miami 31/12–04/01: reserva","Préstamos","Rosarela y Robert","Viajes","USD",17.25,0,"Por facturar",C3,"Un tercio del pago de reserva"),
 ("2026-12-29","DRIVEA RENT A CAR","Minivan en Miami 08/01–12/01: reserva (mitad de Rubén)","Casa","","Viajes","USD",8.63,0,"Por facturar",C3,"Segundo cargo DRIVE A RC* RES #7512 del 29/12, pendiente de procesar en S/186.51, igual que el primero. Se asume que es la reserva de la minivan (US$51.76, como la del auto); confírmalo y revisa el monto en dólares cuando se procese"),
 ("2026-12-29","DRIVEA RENT A CAR","Minivan en Miami 08/01–12/01: reserva (tu mitad)","Fiorela","","Viajes","USD",8.63,0,"Por facturar",C3,"Tercio de la pareja US$17.26, mitad y mitad"),
 ("2026-12-29","DRIVEA RENT A CAR","Minivan en Miami 08/01–12/01: reserva","Préstamos","Javier y Meche","Viajes","USD",17.25,0,"Por facturar",C3,"Un tercio de la reserva. Te lo deben tus papás"),
 ("2026-12-29","DRIVEA RENT A CAR","Minivan en Miami 08/01–12/01: reserva","Préstamos","Rosarela y Robert","Viajes","USD",17.25,0,"Por facturar",C3,"Un tercio de la reserva"),
 ("2026-12-25","CASAIDEAS PUNTA HERMOSA","Casaideas: 4 futones print 50x50 y 1 mantel (mamá, alquiler playa)","Préstamos","Mamá","Artículos para el hogar","PEN",359.60,0,"Por facturar",C3,"Boleta B035-00044984 del 25/12, 2:00 p.m. Total S/399.50: S/359.60 con la tarjeta y S/39.90 con una nota de crédito tuya. Mamá te debe los S/399.50 completos"),
]

def estado_pago(com, g, mon, cargo, pts, ciclo, per="", fecha=""):
    hasta23 = (fecha or "") <= "2026-12-23"  # los pagos de la familia del 23/12 cubren solo compras hasta esa fecha
    if pts and pts >= cargo: return "Con puntos", "Pagado con puntos BBVA"
    if ciclo == C1:
        if mon == "USD":
            if g == "Fiorela": return "Abonado", "07/12 · BBVA op. 01369755 (US$317.10)"
            return "Abonado", "07/12 · Interbank op. 01672452 (US$ pagados por Fiorela)"
        if com == "ZONA REGISTRAL N X": return "Abonado", "05/11 · voucher BBVA op. 00559632"
        if com == "SANICENTER": return "Abonado", "07/12 · Interbank op. 01438060"
        if g == "Fiorela": return "Abonado", "07/12 · Interbank op. 01438060"
        if g == "Casa": return "Abonado", "07/12 · pagos de Rubén (BCP + Interbank)"
        return "Pendiente", ""
    if com.startswith("DOCKERS"): return "Abonado", "20/11 · Interbank op. 00400415"
    if com == "ESTACION KIO" or (com == "TOTTUS PUNTA HERMOSA" and g == "Préstamos"): return "Abonado", "26/11 · BCP op. 03791188"
    if com == "MDOPAGO FREEPASS" and ciclo == C2: return "Abonado", "07/12 · Interbank op. 01635975"
    if hasta23 and g == "Préstamos" and per == "Javier y Meche" and mon == "USD": return "Abonado", "23/12 · papá, directo a la tarjeta (BCP ops. 07597158 y 07650433)"
    if hasta23 and g == "Préstamos" and per == "Javier y Meche" and mon == "PEN" and com == "ASSIST CARD": return "Abonado", "23/12 · papá, directo a la tarjeta (BBVA op. 000001591)"
    if hasta23 and g == "Préstamos" and per == "Papá" and com.startswith("AMAZON"): return "Abonado", "23/12 · papá, directo a la tarjeta (BCP ops. 07597158 y 07650433)"
    if hasta23 and g == "Préstamos" and per == "Rosarela y Robert": return "Abonado", "23/12 · saldado: US$573 a la tarjeta (op. 000000817) + compensación con tus pasajes y los de Rubén"
    return "Pendiente", ""

mov = []
for i, r in enumerate(M, 1):
    f, com, det, g, per, cat, mon, cargo, pts, est, ciclo, nota = r
    mov.append(dict(id=f"M{i:03d}", ciclo=ciclo, fecha=f or None, comercio=com, detalle=det, grupo=g,
                    persona=per or None, categoria=cat, moneda=mon, cargo=round(cargo, 2),
                    puntos=round(pts, 2), neto=round(cargo - pts, 2), estado=est, nota=nota or None,
                    abonado=estado_pago(com, g, mon, cargo, pts, ciclo, per, f)[0], pago_ref=estado_pago(com, g, mon, cargo, pts, ciclo, per, f)[1] or None))

# Cargos que en la app siguen "Pendiente de procesar": el monto puede cambiar (a veces salen en soles y luego pasan a dólares).
# cargo_ref agrupa las partes de un mismo cargo; app_* es lo que muestra la app hoy.
POR_PROCESAR = [
 dict(ref="DRIVEA-AUTO", fecha="2026-12-29", comercio="DRIVEA RENT A CAR", detalle="Auto en Miami 31/12", app_moneda="PEN", app_monto=186.51,
      registrado="US$ 51.76", nota="DRIVE A RC* RES #7512. Registrado en dólares según el recibo #8398"),
 dict(ref="DRIVEA-MINIVAN", fecha="2026-12-29", comercio="DRIVEA RENT A CAR", detalle="Minivan en Miami 08/01", app_moneda="PEN", app_monto=186.51,
      registrado="US$ 51.76", nota="DRIVE A RC* RES #7512. Segundo cargo igual al primero: se asume que es la reserva de la minivan"),
 dict(ref="UBER-2812", fecha="2026-12-28", comercio="DLC UBER RIDES", detalle="Taxi", app_moneda="PEN", app_monto=19.90, registrado="S/ 19.90", nota=""),
]
for r in mov:
    r["procesado"] = True; r["cargo_ref"] = None
    for pp in POR_PROCESAR:
        if r["fecha"] == pp["fecha"] and r["comercio"] == pp["comercio"] and r["detalle"].startswith(pp["detalle"]):
            r["procesado"] = False; r["cargo_ref"] = pp["ref"]
por_procesar = [dict(pp, procesado=False) for pp in POR_PROCESAR]

ciclos = [
  dict(ciclo=C1, nombre="11 oct – 10 nov 2026", cierre="2026-11-10", vence="2026-12-07", facturado=True,
       deuda_pen=7357.10, deuda_usd=437.94, minimo_pen=402.89, minimo_usd=20.78, linea_pen=50600.00,
       saldo_anterior_pen=3875.58, saldo_anterior_usd=239.75,
       saldo_app_pen=6827.62, saldo_app_usd=437.94, saldo_app_fecha="2026-12-07",
       tc_ref=round(1106.99/317.10, 4)),
  dict(ciclo=C2, nombre="11 nov – 10 dic 2026", cierre="2026-12-10", vence="2027-01-05", facturado=True,
       deuda_pen=1756.82, deuda_usd=4407.07, minimo_pen=155.71, minimo_usd=189.83, linea_pen=50600.00,
       saldo_anterior_pen=7357.10, saldo_anterior_usd=437.94,
       saldo_app_pen=1756.82, saldo_app_usd=4407.07, saldo_app_fecha="2026-12-10",
       nota="Tienes activado el cobro automático del pago mínimo: paga el total para no generar intereses (S/ 87.47 + US$ 67.41 si solo pagas el mínimo).",
       tc_ref=round(1106.99/317.10, 4)),
  dict(ciclo=C3, nombre="11 dic 2026 – 10 ene 2027", cierre="2027-01-10", vence=None, facturado=False, etiqueta="en curso",
       deuda_pen=None, deuda_usd=None, minimo_pen=None, minimo_usd=None, linea_pen=50600.00,
       saldo_anterior_pen=None, saldo_anterior_usd=None,
       saldo_app_pen=None, saldo_app_usd=None, saldo_app_fecha=None,
       tc_ref=round(1106.99/317.10, 4)),
]

# Abonos a la tarjeta. momento: "En el estado" (ya restado en el PDF), "Antes del saldo app", "Después del saldo app"
abonos = [
 ("A01","2026-11-05","",C1,"PEN",2300.00,"Pago deuda anterior","Estado BBVA pág. 3","En el estado","Confirmado","No es un pago adicional del 07/12."),
 ("A02","2026-11-05","",C1,"PEN",1576.00,"Pago deuda anterior","Estado BBVA pág. 3","En el estado","Confirmado","Junto con S/2,300 cancela casi todo el saldo anterior."),
 ("A03","2026-11-05","",C1,"USD",240.00,"Pago deuda anterior","Estado BBVA pág. 3","En el estado","Confirmado","Saldo anterior US$239.75; sobrepago US$0.25."),
 ("A04","2026-11-05","16:14",C1,"PEN",731.50,"SUNARP (reembolso papá)","Voucher BBVA op. 00559632","En el estado","Confirmado","Ya está dentro del estado de cuenta."),
 ("A05","2026-11-20","16:28",C1,"PEN",321.00,"Dockers","Interbank op. 00400415","Antes del saldo app","Confirmado","Compra de la siguiente facturación; BBVA lo aplicó al saldo anterior."),
 ("A06","2026-11-26","15:39",C1,"PEN",204.00,"Gasolina + bandejas (reembolso mamá)","BCP op. 03791188","Antes del saldo app","Confirmado","S/203.19 de compras + S/0.81. La comisión BCP de S/4 no es abono."),
 ("A07","2026-12-07","11:39",C1,"USD",317.10,"Consumos en US$ de Fiorela","BBVA op. 01369755","Después del saldo app","Confirmado","En soles costó S/1,106.99 (compra de dólares)."),
 ("A08","2026-12-07","13:04",C1,"PEN",2824.39,"Fiorela S/790.39 + Sanicenter mamá S/2,034","Interbank op. 01438060","Después del saldo app","Confirmado","Abono del 07/12."),
 ("A09","2026-12-07","16:18",C1,"PEN",1900.00,"Rubén: adelanto para gastos de casa","BCP op. 04533630","Después del saldo app","Confirmado","Desde la cuenta Gastos Casa. La comisión BCP de S/4 no es abono."),
 ("A10","2026-12-07","16:46",C1,"PEN",3036.00,"Rubén: resto de gastos de casa","Interbank op. 01610046","Después del saldo app","Confirmado","Pago inmediato; se refleja en hasta 10 minutos."),
 ("A12","2026-12-07","18:00",C1,"USD",120.84,"Deuda en US$ de Casa (Pacífico + ChatGPT), pagada por Fiorela","Interbank op. 01672452","Después del saldo app","Confirmado","Desde la cuenta en dólares de Fiorela. Se resta de su parte en el próximo estado."),
 ("A13","2026-12-07","19:08",C2,"USD",14.70,"Puntos BBVA: Microsoft (07/12)","Puntos BBVA op. 00010806","Pago con puntos","Confirmado","1,955 puntos. Figura en el estado del 10/12."),
 ("A14","2026-12-07","19:09",C2,"PEN",15.00,"Puntos BBVA: Uber S/15.00 (01/12)","Puntos BBVA op. 00012638","Pago con puntos","Confirmado","555 puntos. Figura en el estado del 10/12."),
 ("A15","2026-12-07","19:09",C2,"PEN",19.90,"Puntos BBVA: Uber S/19.90 (28/11)","Puntos BBVA op. 00013582","Pago con puntos","Confirmado","736 puntos. Figura en el estado del 10/12."),
 ("A16","2026-12-07","",C2,"PEN",13.80,"Puntos BBVA: Uber S/13.80 (01/12)","Estado de cuenta del 10/12","Pago con puntos","Confirmado","No estaba registrado; aparece en el estado del 10/12."),
 ("A17","2026-12-14","20:51",C3,"PEN",23.50,"Puntos BBVA: Uber S/23.50 (11/12)","Puntos BBVA op. 00793326","Pago con puntos","Por verificar","870 puntos. Ya figura en la app (PAGA CON PUNTOS S/ -23.50, 14/12). Confirmar en el estado del 10/01."),
 ("A18","2026-12-23","22:54",C3,"PEN",861.00,"Papá: seguro de viaje de mamá (Assist Card)","BBVA op. 000001591 (pago de tarjeta de terceros desde la Cuenta fácil •0890 de papá)","Adelanto próxima facturación","Confirmado","Cubre el seguro de mamá (S/860.80) del 21/12; S/0.20 de más. BBVA lo aplica a la deuda en soles más antigua (vence 05/01)."),
 ("A19","2026-12-23","22:57",C3,"USD",573.00,"Rosarela y Robert: saldo neto de las cuentas del viaje","BBVA op. 000000817 (pago de tarjeta de terceros desde la Cuenta fácil •1181)","Adelanto próxima facturación","Confirmado","Neto de lo que te debían (US$2,194.29) menos tus pasajes LATAM y los de Rubén (US$1,622.06) = US$572.23; abonaron US$0.77 de más. BBVA lo aplica a la deuda en dólares más antigua (vence 05/01)."),
 ("A20","2026-12-23","22:52",C3,"USD",2670.00,"Papá: deuda del viaje a Miami (parte 1)","BCP op. 07597158 (pago de tarjeta desde Cuentas de Ahorro •0190; comisión BCP US$1.18 la pagó él)","Adelanto próxima facturación","Confirmado","Con A21 cubre US$3,747.99 de papá y mamá: crucero, Booking, Airbnb, refrescos, seguro de papá y silla de ruedas. BBVA lo aplica a la deuda en dólares más antigua (vence 05/01)."),
 ("A21","2026-12-23","23:04",C3,"USD",1078.00,"Papá: deuda del viaje a Miami (parte 2)","BCP op. 07650433 (pago de tarjeta desde Cuentas de Ahorro •0190; comisión BCP US$1.18 la pagó él)","Adelanto próxima facturación","Confirmado","Junto con A20 suma US$3,748.00 (US$0.01 de más)."),
 ("A22","2026-12-23","22:49",C3,"PEN",3748.00,"Tu adelanto en soles: lo que pagó tu hermana por error y ya le devolviste","BCP op. 07580563 (desde Cuentas de Ahorro •0190; cobrado US$1,078.47 al TC 3.479, comisión S/4 la pagaron ellos)","Adelanto próxima facturación","Confirmado","Tu hermana, en nombre de papá, pagó S/3,748 en soles por error (luego pagó bien en dólares). Fiorela se los devolvió el 29/12, 9:13 a.m. (Interbank op. 00142334, a Triveño Rod** Ros**). Desde entonces este abono es dinero de Fiorela: un adelanto en soles en la tarjeta."),
 ("A23","2026-12-29","06:31",C3,"PEN",130.69,"Puntos BBVA: Falabella S/130.69 (24/12, regalo del intercambio)","Puntos BBVA op. 00064084","Pago con puntos","Por verificar","4,836 puntos (incluye el ITF). En la app figura PAGA CON PUNTOS_FALABELLA S/ -130.69. Confirmar en el estado del 10/01."),
 ("A11","2026-12-07","17:18",C2,"PEN",299.00,"Licuadora regalo (tu parte + la de los 3 participantes)","Interbank op. 01635975","Adelanto próxima facturación","Confirmado","Cubre la compra de S/299 del 30/11."),
]
abonos = [dict(id=a, fecha=f, hora=h or None, ciclo=c, moneda=m, monto=v, motivo=mo, documento=doc, momento=mm, confirmacion=cf, notas=nt)
          for a,f,h,c,m,v,mo,doc,mm,cf,nt in abonos]
PUNTOS = {"A13": 1955, "A14": 555, "A15": 736, "A17": 870, "A23": 4836}
for a in abonos: a["puntos"] = PUNTOS.get(a["id"])
# Abonos de otras personas que Fiorela tiene que devolver
DEVOLVER = {"A22": dict(a_quien="Hermana", estado="Devuelto")}
DE_FIORELA = {"A22"}  # abonos hechos por otra persona que ahora son dinero de Fiorela
for a in abonos:
    d = DEVOLVER.get(a["id"]); a["devolver_a"] = d["a_quien"] if d else None; a["devolver_estado"] = d["estado"] if d else None
    a["de"] = "Fiorela" if a["id"] in DE_FIORELA else None

prestamos = [
 ("P01",C1,"05/11","Papá","SUNARP",731.50,731.50,731.50,"Pago 05/11 ya incluido en el estado."),
 ("P02",C1,"07/12","Mamá","Sanicenter (remodelación)",2034.00,2034.00,2034.00,"Parte del abono de S/2,824.39 del 07/12."),
 ("P03",C2,"26/11","Mamá","Gasolina KIO",143.39,143.39,143.39,"Dentro del abono de S/204 del 26/11."),
 ("P04",C2,"26/11","Mamá","Bandejas Tottus",59.80,59.80,59.80,"Dentro del abono de S/204 (S/0.81 de más)."),
 ("P05",C2,"Nov/Dic","Participante 2","Licuadora regalo",74.75,74.75,74.75,"Abonado con el pago de la licuadora del 07/12."),
 ("P06",C2,"Nov/Dic","Participante 3","Licuadora regalo",74.75,74.75,74.75,"Abonado con el pago de la licuadora del 07/12."),
 ("P07",C2,"07/12","Participante 4","Licuadora regalo",74.75,74.75,74.75,"Depositó el 07/12; abonado con el pago de la licuadora."),
 ("P08",C2,"29/11","Mamá","Productos químicos (50%)",87.10,87.10,0,"Te depositó a tu BCP; falta abonarlo a la tarjeta."),
 ("P09",C2,"03/12","Javier y Meche","Crucero Royal Caribbean",1703.58,1703.58,1703.58,"En dólares. Cabina 9256. Pagado por papá el 23/12 directo a la tarjeta (BCP, US$2,670.00 op. 07597158 + US$1,078.00 op. 07650433)."),
 ("P10",C2,"03/12","Rosarela y Robert","Crucero Royal Caribbean",1208.58,1208.58,573.00,"En dólares. Cabina 9253. Saldado el 23/12: compensado con los pasajes LATAM de Fiorela y Rubén que pagó Rosarela (US$1,622.06) + US$573.00 abonados a la tarjeta (op. 000000817, US$0.77 de más). Lo compensado no entra a la tarjeta: ese saldo lo cubres tú."),
 ("P11",C3,"13/12","Javier y Meche","Hotel Miami (Booking, 1/3)",430.91,430.91,430.91,"En dólares. Reserva 5940851225, 31/12–04/01. Pagado por papá el 23/12 directo a la tarjeta (BCP, US$2,670.00 op. 07597158 + US$1,078.00 op. 07650433)."),
 ("P12",C3,"13/12","Rosarela y Robert","Hotel Miami (Booking, 1/3)",430.91,430.91,0,"En dólares. Reserva 5940851225, 31/12–04/01. Saldado el 23/12 por compensación con tus pasajes LATAM: no entra dinero a la tarjeta."),
 ("P13",C3,"16/12","Javier y Meche","Airbnb Miami 08/01–12/01 (1/3)",484.08,484.08,484.08,"En dólares (BBVA lo cobró en US$). Código HM3J3M4ZSF. Pagado por papá el 23/12 directo a la tarjeta (BCP, US$2,670.00 op. 07597158 + US$1,078.00 op. 07650433)."),
 ("P14",C3,"16/12","Rosarela y Robert","Airbnb Miami 08/01–12/01 (1/3)",484.08,484.08,0,"En dólares (BBVA lo cobró en US$). Código HM3J3M4ZSF. Saldado el 23/12 por compensación con tus pasajes LATAM: no entra dinero a la tarjeta."),
 ("P15",C3,"15/12","Javier y Meche","Crucero: paquetes de refrescos (2)",141.44,141.44,141.44,"En dólares. US$70.72 c/u con propinas. Pagado por papá el 23/12 directo a la tarjeta (BCP, US$2,670.00 op. 07597158 + US$1,078.00 op. 07650433)."),
 ("P16",C3,"15/12","Rosarela y Robert","Crucero: paquete de refrescos de Robert (1)",70.72,70.72,0,"En dólares. Incluye propinas. Saldado el 23/12 por compensación con tus pasajes LATAM: no entra dinero a la tarjeta."),
 ("P17",C3,"18/12","Papá","Silla de ruedas eléctrica (Amazon)",597.98,597.98,597.98,"En dólares: al 23/12 la app muestra AMAZON MKTPL US$597.98 (antes, en proceso, figuraba S/2,142.29). Pedido 112-4252215-0269017. Pagado por papá el 23/12 directo a la tarjeta (BCP, US$2,670.00 op. 07597158 + US$1,078.00 op. 07650433)."),
 ("P18",C3,"21/12","Mamá","Sodimac Cañete (parte de mamá)",246.50,0,0,"Boleta B813-00009164 (total S/413.00, dividido con tu hermana). Alquiler playa. Detalle en Movimientos."),
 ("P19",C3,"21/12","Mamá","Liderman Parque C",3.00,0,0,"Aviso BBVA 21/12."),
 ("P20",C3,"21/12","Papá","Leña (Yape a Abrahan Lec*)",30.00,0,0,"Pagado por Yape el 21/12, 11:07 a.m., op. 07698595, a Abrahan Lec*. No pasó por la tarjeta: cuando papá te pague, no hace falta abonarlo a BBVA."),
 ("P21",C3,"21/12","Hermana","Sodimac Cañete: insecticidas Raid",166.50,166.50,0,"Parte de la boleta B813-00009164 (total S/413.00): 1 Raid zancudos, 2 Raid Acción Total y 2 pastillas Raid. Tu hermana te pagó S/166.50 por Yape a tu BCP el 23/12, 10:04 p.m. (op. 20081947): falta abonarlo a la tarjeta."),
 ("P22",C3,"21/12","Javier y Meche","Seguro de viaje Assist Card (1/3)",860.80,860.80,860.80,"En soles. Seguro anual de mamá (voucher 51010104951, boleta BB13-0174876). Papá lo pagó directo a la tarjeta el 23/12, 10:54 p.m.: S/861.00 (op. 000001591), S/0.20 de más."),
 ("P23",C3,"21/12","Javier y Meche","Seguro de viaje Assist Card (papá)",390.00,390.00,390.00,"En dólares. Comprado en IZI*Quiet Travel, autorización 325903. Pagado por papá el 23/12 directo a la tarjeta (BCP, US$2,670.00 op. 07597158 + US$1,078.00 op. 07650433). Total US$3,748.00 por US$3,747.99: US$0.01 de más."),
 ("P24",C3,"25/12","Mamá","Casaideas: 4 futones y 1 mantel (alquiler playa)",359.60,0,0,"Boleta B035-00044984. Con la tarjeta S/359.60; además S/39.90 con una nota de crédito tuya, así que mamá te debe S/399.50 en total (ver Deudas de la familia)."),
 ("P25",C3,"29/12","Javier y Meche","Auto Miami DriveA (reserva, 1/3)",17.25,0,0,"En dólares. Reserva MIA-04667. Total del alquiler US$747.16: US$249.05 por pareja cuando se cobre el resto."),
 ("P26",C3,"29/12","Rosarela y Robert","Auto Miami DriveA (reserva, 1/3)",17.25,0,0,"En dólares. Reserva MIA-04667. Total del alquiler US$747.16: US$249.05 por pareja cuando se cobre el resto."),
 ("P27",C3,"29/12","Javier y Meche","Minivan Miami DriveA (reserva, 1/3)",17.25,0,0,"En dólares. Total de la minivan US$538.47: US$179.49 por pareja (ver Deudas de la familia)."),
 ("P28",C3,"29/12","Rosarela y Robert","Minivan Miami DriveA (reserva, 1/3)",17.25,0,0,"En dólares. Total de la minivan US$538.47: US$179.49 por pareja (ver Deudas de la familia)."),
]
USD_IDS = {"P17", "P23", "P25", "P26", "P27", "P28"}
prestamos = [dict(id=i, ciclo=c, fecha_ref=fr, persona=p, compra=co, moneda=("USD" if ("Crucero" in co or "Hotel" in co or "Airbnb" in co or i in USD_IDS) else "PEN"), prestado=a, cobrado=r,
                  por_cobrar=round(a-r,2), abonado_bbva=ab, sin_abonar=round(r-ab,2), observaciones=ob)
             for i,c,fr,p,co,a,r,ab,ob in prestamos]

# tipo "deposito": lo que Rubén pagó; tipo "arrastre": saldo que se mueve entre facturaciones (+ suma a lo que debe, - lo quita)
aportes = [
 dict(id="R01", ciclo=C1, fecha="2026-12-07", quien="Rubén", tipo="deposito", monto_pen=1900.00, detalle="Adelanto; abonado a BBVA el 07/12 (BCP op. 04533630)"),
 dict(id="R02", ciclo=C1, fecha="2026-12-07", quien="Rubén", tipo="deposito", monto_pen=3036.00, detalle="Resto; abonado a BBVA el 07/12 (Interbank op. 01610046)"),
 dict(id="R03", ciclo=C1, fecha="2026-12-07", quien="Rubén", tipo="arrastre", monto_pen=-19.86, detalle="S/ 19.86 del seguro de desgravamen se pasaron a la facturación de diciembre"),
 dict(id="R04", ciclo=C2, fecha="2026-12-07", quien="Rubén", tipo="arrastre", monto_pen=19.86, detalle="Incluye S/ 19.86 pendientes de noviembre (seguro de desgravamen)"),
 dict(id="R05", ciclo=C3, fecha="2026-12-14", quien="Rubén", tipo="deposito", monto_pen=52.00, detalle="Yape de RUBEN DARIO SEPULVEDA ALTAMIRANO por el pedido Rappi del 14/12 (S/51.80). Está en tu cuenta, no abonado a la tarjeta"),
]

# Control mensual de la casa: Rubén deposita una base fija para servicios; lo que sobra va a la parte de Casa
# de la tarjeta, y la diferencia se le pide como adicional. El mes es el del vencimiento de la tarjeta.
casa_meses = [
 dict(mes="2026-12", nombre="Diciembre 2026", ciclo=C2, base=2500.00, base_recibido=False, base_fecha=None,
      nota="Servicios de diciembre + tarjeta del cierre de diciembre (11 nov – 10 dic, vence el 05/01)."),
 dict(mes="2027-01", nombre="Enero 2027", ciclo=C3, base=2500.00, base_recibido=False, base_fecha=None,
      nota="Servicios de enero + tarjeta del cierre de enero (11 dic – 10 ene). Estimado hasta que llegue el estado de cuenta."),
]
# Servicios de la casa pagados con la base (mes, servicio, monto, estado, fecha, nota). Se llenan con los recibos.
servicios = [
 dict(mes="2026-12", servicio="Luz del Sur (luz)", monto=135.90, estado="Pagado", fecha="2026-12-23", nota="Yape 11:53 p.m., op. 05281973"),
 dict(mes="2026-12", servicio="WIN (internet)", monto=138.90, estado="Pagado", fecha="2026-12-23", nota="Yape 11:52 p.m., op. 05182258"),
 dict(mes="2026-12", servicio="Entel (celular postpago)", monto=39.95, estado="Pagado", fecha="2026-12-23", nota="Yape 11:52 p.m., op. 05381893. A nombre de Fiorela: confirmar si es de la casa"),
 dict(mes="2026-12", servicio="Cálidda (gas)", monto=22.30, estado="Pagado", fecha="2026-12-23", nota="Yape 11:52 p.m., op. 01660611"),
 dict(mes="2026-12", servicio="Mantenimiento (incluye agua)", monto=216.46, estado="Pagado", fecha="2026-12-23", nota="Transferencia diferida Interbank a una cuenta BBVA, 11:50 p.m., op. 00684640"),
]

# Servicios que se pagan cada mes con el depósito de Rubén (lista para marcar). Orden = orden en pantalla.
servicios_catalogo = [
 dict(servicio="Luz", empresa="Luz del Sur", clave="Luz del Sur (luz)", confirmado=True),
 dict(servicio="Gas", empresa="Cálidda", clave="Cálidda (gas)", confirmado=True),
 dict(servicio="Internet", empresa="WIN", clave="WIN (internet)", confirmado=True),
 dict(servicio="Celular", empresa="Entel postpago", clave="Entel (celular postpago)", confirmado=True),
 dict(servicio="Mantenimiento", empresa="Incluye el agua", clave="Mantenimiento (incluye agua)", confirmado=True),
]

# Deudas de la familia: todo lo que Fiorela presta, con tarjeta o con su billetera (Yape, Plin, transferencia).
# Copia de la hoja "Deudas familiares" (filas 6–37, rev. 46) + préstamos con tarjeta anteriores a la hoja.
# id, direccion, persona, tipo, fecha, concepto, medio, moneda, prestado, devuelto, receptor, falta_abonar, nota
D = [
 ("H06","Te deben","Papá","Alquiler Abancay","2026-12-08","Contratista a Abancay","Transferencia","PEN",4384.00,4384.00,"Celso Rodriguez Cardenas",0,"BBVA op. 00475662. Te pagó el 17/12 (op. 00426413)"),
 ("H07","Te deben","Mamá","Préstamo depa playa","2026-12-08","Mantenimiento casa de playa / construcción","Transferencia","PEN",370.00,370.00,"Inversiones JLC E.I.R.L.",0,"BCP op. 00059174. Te pagó el 14/12"),
 ("H08","Te deben","Mamá","Préstamo depa playa","2026-12-08","Mantenimiento casa de playa / construcción","Transferencia","PEN",40.00,40.00,"Inversiones JLC E.I.R.L.",0,"BCP op. 00063585. Te pagó el 14/12"),
 ("H09","Te deben","Mamá","Préstamo depa playa","2026-12-08","Mantenimiento casa de playa / construcción","Plin","PEN",500.00,500.00,"Daniel Grey Ticona",0,"Plin op. 00334381. Te pagó el 14/12"),
 ("H10","Te deben","Mamá","Préstamo depa playa","2026-12-08","Mantenimiento casa de playa / construcción","Transferencia","PEN",2.50,2.50,"Inversiones JLC E.I.R.L.",0,"BCP op. 00059923. Te pagó el 14/12"),
 ("H11","Te deben","Mamá","Préstamo depa playa","2026-12-19","Compra de tubos","Transferencia","PEN",89.00,0,"Pedro Tacanga",0,"Interbank op. 00586350"),
 ("H12","Te deben","Mamá","Alquiler playa","2026-12-21","Sodimac Cañete: limpieza, insecticidas y artículos","Tarjeta BBVA","PEN",246.50,0,"Sodimac Cañete",0,"Boleta B813-00009164 (total S/413.00, dividido con tu hermana)"),
 ("H13","Te deben","Mamá","Alquiler playa","2026-12-21","Liderman Parque C","Tarjeta BBVA","PEN",3.00,0,"Liderman Parque C",0,""),
 ("H14","Te deben","Mamá","Alquiler playa","2026-12-21","Plantas del vivero","Yape","PEN",315.00,0,"Elio Gue* (vivero)",0,"Yape op. 08979591"),
 ("H15","Te deben","Hermana","Personal","2026-12-21","Sodimac Cañete: insecticidas Raid","Tarjeta BBVA","PEN",166.50,166.50,"Sodimac Cañete",166.50,"Te pagó el 23/12 por Yape a tu BCP (op. 20081947)"),
 ("H16","Te deben","Papá","Personal","2026-12-18","Silla de ruedas eléctrica (Amazon)","Tarjeta BBVA","USD",597.98,597.98,"Amazon (TRAILIKE)",0,"Papá lo pagó el 23/12 directo a la tarjeta"),
 ("H17","Te deben","Papá","Casa Lima","2026-12-21","Leña","Yape","PEN",30.00,0,"Abrahan Lec*",0,"Yape op. 07698595"),
 ("H18","Te deben","Javier y Meche","Viaje Miami","2026-12-03","Crucero Royal Caribbean (cabina 9256)","Tarjeta BBVA","USD",1703.58,1703.58,"Royal Caribbean",0,"Papá lo pagó el 23/12 directo a la tarjeta"),
 ("H19","Te deben","Rosarela y Robert","Viaje Miami","2026-12-03","Crucero Royal Caribbean (cabina 9253)","Tarjeta BBVA","USD",1208.58,1208.58,"Royal Caribbean",0,"Saldado el 23/12: compensación con tus pasajes + US$573 a la tarjeta"),
 ("H20","Te deben","Javier y Meche","Viaje Miami","2026-12-13","Hotel Miami 31/12–04/01 (Booking, 1/3)","Tarjeta BBVA","USD",430.91,430.91,"Booking.com",0,"Papá lo pagó el 23/12 directo a la tarjeta"),
 ("H21","Te deben","Rosarela y Robert","Viaje Miami","2026-12-13","Hotel Miami 31/12–04/01 (Booking, 1/3)","Tarjeta BBVA","USD",430.91,430.91,"Booking.com",0,"Saldado el 23/12 por compensación"),
 ("H22","Te deben","Javier y Meche","Viaje Miami","2026-12-15","Crucero: paquetes de refrescos (2)","Tarjeta BBVA","USD",141.44,141.44,"Royal Caribbean",0,"Papá lo pagó el 23/12 directo a la tarjeta"),
 ("H23","Te deben","Rosarela y Robert","Viaje Miami","2026-12-15","Crucero: paquete de refrescos de Robert","Tarjeta BBVA","USD",70.72,70.72,"Royal Caribbean",0,"Saldado el 23/12 por compensación"),
 ("H24","Te deben","Javier y Meche","Viaje Miami","2026-12-16","Airbnb Miami 08/01–12/01 (1/3)","Tarjeta BBVA","USD",484.08,484.08,"Airbnb",0,"Papá lo pagó el 23/12 directo a la tarjeta"),
 ("H25","Te deben","Rosarela y Robert","Viaje Miami","2026-12-16","Airbnb Miami 08/01–12/01 (1/3)","Tarjeta BBVA","USD",484.08,484.08,"Airbnb",0,"Saldado el 23/12 por compensación"),
 ("H26","Te deben","Javier y Meche","Viaje Miami","2026-12-21","Seguro de viaje Assist Card (mamá)","Tarjeta BBVA","PEN",860.80,860.80,"Assist Card",0,"Papá lo pagó el 23/12 directo a la tarjeta (S/861)"),
 ("H27","Te deben","Javier y Meche","Viaje Miami","2026-12-21","Seguro de viaje Assist Card (papá)","Tarjeta BBVA","USD",390.00,390.00,"IZI*Quiet Travel",0,"Papá lo pagó el 23/12 directo a la tarjeta"),
 ("H28","Te deben","Mamá","Alquiler playa","2026-12-22","Balde, botiquín y otros","Yape","PEN",84.00,0,"Claudia Paniagua Penado",0,"Yape op. 04341241"),
 ("H29","Te deben","Mamá","Alquiler playa","2026-12-22","Pintura látex para la fachada","Plin","PEN",301.00,0,"Claudia S Risco M",0,"Plin op. 74750464"),
 ("H30","Te deben","Mamá","Alquiler playa","2026-12-23","Raqueta de ping-pong (1.ª)","Plin","PEN",30.00,0,"Gladys Carolina Cabezas Castro",0,"Plin op. 00521192"),
 ("H31","Te deben","Mamá","Alquiler playa","2026-12-23","Raqueta de ping-pong (2.ª)","Plin","PEN",30.00,0,"Gladys Carolina Cabezas Castro",0,"Plin op. 01341534"),
 ("H33","Te deben","Mamá","Alquiler playa","2026-12-25","Casaideas Punta Hermosa: 4 futones y 1 mantel","Tarjeta BBVA","PEN",399.50,0,"Casaideas (DH Empresas Perú S.A.)",0,"Boleta B035-00044984. S/359.60 con la tarjeta y S/39.90 con una nota de crédito tuya"),
 ("H34","Te deben","Javier y Meche","Viaje Miami","2026-12-29","Auto en Miami 31/12–04/01 (DriveA, 1/3 del total)","Tarjeta BBVA","USD",249.05,0,"DriveA Rent a Car",0,"Reserva MIA-04667, total US$747.16 entre 3 parejas. En la tarjeta ya salió la reserva (US$51.76 el 29/12, US$17.25 por pareja); faltan US$695.40. Se cobra antes del viaje"),
 ("H35","Te deben","Rosarela y Robert","Viaje Miami","2026-12-29","Auto en Miami 31/12–04/01 (DriveA, 1/3 del total)","Tarjeta BBVA","USD",249.05,0,"DriveA Rent a Car",0,"Reserva MIA-04667, total US$747.16 entre 3 parejas. En la tarjeta ya salió la reserva (US$51.76 el 29/12, US$17.25 por pareja); faltan US$695.40. Se cobra antes del viaje"),
 ("H36","Te deben","Javier y Meche","Viaje Miami","2026-12-29","Minivan en Miami 08/01–12/01 (DriveA, 1/3 del total)","Tarjeta BBVA","USD",179.49,0,"DriveA Rent a Car",0,"Minivan 7 plazas, 5 días: recojo en el puerto de Miami y devolución en el aeropuerto. Total US$538.47 entre 3 parejas. Reserva con US$50 (aún no cobrada); depósito retornable de US$300 aparte, no se divide. Se cobra antes del viaje"),
 ("H37","Te deben","Rosarela y Robert","Viaje Miami","2026-12-29","Minivan en Miami 08/01–12/01 (DriveA, 1/3 del total)","Tarjeta BBVA","USD",179.49,0,"DriveA Rent a Car",0,"Minivan 7 plazas, 5 días: recojo en el puerto de Miami y devolución en el aeropuerto. Total US$538.47 entre 3 parejas. Reserva con US$50 (aún no cobrada); depósito retornable de US$300 aparte, no se divide. Se cobra antes del viaje"),
 ("H32","Tú debes","Rosarela y Robert","Viaje Miami","2026-12-02","Pasajes LATAM de Fiorela y Rubén","Compensación","USD",1622.06,1622.06,"LATAM (pagaron Rosarela y Robert)",0,"Saldado el 23/12: se compensó con lo que te debían"),
 # préstamos con tarjeta anteriores a la hoja
 ("T01","Te deben","Papá","Trámites","2026-10-26","SUNARP","Tarjeta BBVA","PEN",731.50,731.50,"Zona Registral N X",0,"Abonado a la tarjeta el 05/11"),
 ("T02","Te deben","Mamá","Remodelación","2026-11-05","Sanicenter (remodelación)","Tarjeta BBVA","PEN",2034.00,2034.00,"Sanicenter",0,"Abonado a la tarjeta el 07/12"),
 ("T03","Te deben","Mamá","Personal","2026-11-26","Gasolina KIO","Tarjeta BBVA","PEN",143.39,143.39,"Estación KIO",0,"Abonado a la tarjeta el 26/11"),
 ("T04","Te deben","Mamá","Personal","2026-11-26","Bandejas Tottus","Tarjeta BBVA","PEN",59.80,59.80,"Tottus Punta Hermosa",0,"Abonado a la tarjeta el 26/11"),
 ("T05","Te deben","Mamá","Personal","2026-11-29","Productos químicos (50%)","Tarjeta BBVA","PEN",87.10,87.10,"Productos Químicos Perú",87.10,"Te depositó a tu BCP"),
 ("T06","Te deben","Regalo licuadora","Regalo","2026-11-30","Licuadora regalo (3 participantes)","Tarjeta BBVA","PEN",224.25,224.25,"Mercado Pago (Freepass)",0,"Abonado a la tarjeta el 07/12"),
 # lo que Fiorela tiene que devolver
 ("F01","Tú debes","Hermana","Pago por error","2026-12-23","Pagó tu tarjeta por error en soles (en nombre de papá)","Pago a tu tarjeta","PEN",3748.00,3748.00,"Triveño Rod** Ros**",0,"Su pago: BCP op. 07580563. Se lo devolviste el 29/12, 9:13 a.m., por Interbank (op. 00142334). Ese dinero quedó como adelanto tuyo en soles en la tarjeta"),
]
deudas = []
for i,dr,per,tipo,f,con,medio,mon,pr,dev,rec,fa,nt in D:
    sal = round(pr - dev, 2)
    deudas.append(dict(id=i, direccion=dr, persona=per, tipo=tipo, fecha=f, concepto=con, medio=medio, moneda=mon,
        monto=pr, devuelto=dev, saldo=sal, estado=("Pagado" if sal <= 0.005 else "Parcial" if dev > 0 else "Pendiente"),
        receptor=rec or None, falta_abonar=fa, nota=nt or None))

# Saldos a favor que hay que restar más adelante (para no pagar doble)
a_favor = [
 dict(id="F01", ciclo_origen=C1, ciclo_aplica=C2, quien="Fiorela", moneda="USD", monto=120.84,
      detalle="Pagaste el 07/12 (Interbank op. 01672452) la deuda en dólares de Casa (Pacífico + ChatGPT). Rubén ya la cubrió en soles y esos soles quedaron como saldo a favor en la tarjeta. Descontado en el reparto de la facturación 11 nov – 10 dic.",
      estado="Aplicado"),
]

meta = [{"label":"Fuente","value":"Estado de cuenta BBVA Visa •0117 (corte 10/11/2026), Excel de control del 07/12/2026 y lo que Fiorela informa por chat"},
        {"label":"Generado con","value":"build_data.py"}]
for name, rows in [("movimientos",mov),("ciclos",ciclos),("abonos",abonos),("prestamos",prestamos),("aportes",aportes),("a_favor",a_favor),("casa_meses",casa_meses),("servicios",servicios),("servicios_catalogo",servicios_catalogo),("familia",deudas),("por_procesar",por_procesar)]:
    with open(os.path.join(OUT, f"{name}.json"), "w", encoding="utf-8") as fh:
        json.dump({"rows": rows, "meta": meta}, fh, ensure_ascii=False, indent=0)

# --- controles
def s(rows, **kw):
    return round(sum(r["neto"] for r in rows if all(r[k]==v for k,v in kw.items())), 2)
c1 = [r for r in mov if r["ciclo"]==C1 and r["comercio"]!="SEGURO DE DESGRAVAMEN"]
print("Bruto PEN", round(sum(r["cargo"] for r in c1 if r["moneda"]=="PEN"),2), "USD", round(sum(r["cargo"] for r in c1 if r["moneda"]=="USD"),2),
      "puntos", round(sum(r["puntos"] for r in c1),2))
for g in ["Casa","Fiorela","Préstamos","Por asignar"]:
    print(C1, g, s([r for r in mov if r["ciclo"]==C1], grupo=g, moneda="PEN"), s([r for r in mov if r["ciclo"]==C1], grupo=g, moneda="USD"))
for g in ["Casa","Fiorela","Préstamos","Por asignar"]:
    print(C2, g, s([r for r in mov if r["ciclo"]==C2], grupo=g, moneda="PEN"))
# conciliación ciclo 1
pen = 3875.58 + sum(r["cargo"] for r in mov if r["ciclo"]==C1 and r["moneda"]=="PEN") - sum(r["puntos"] for r in mov if r["ciclo"]==C1) - sum(a["monto"] for a in abonos if a["momento"]=="En el estado" and a["moneda"]=="PEN")
usd = 239.75 + sum(r["cargo"] for r in mov if r["ciclo"]==C1 and r["moneda"]=="USD") - sum(a["monto"] for a in abonos if a["momento"]=="En el estado" and a["moneda"]=="USD")
print("Deuda calculada", round(pen,2), round(usd,2), "vs 7357.10 437.94")
