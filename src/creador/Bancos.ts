// Aquí está qué archivo del banco original (recursos-originales/m23/bancos) corresponde a cada efecto del juego, para
// compararlos en el modo creador, y por qué los demás no se usan. Solo en desarrollo.
// El de cada VOZ está con su línea, en docs/voces/guion.json (`banco`).
export const BANCO_EFECTOS: Readonly<Record<string, { archivo: string; nombre: string; nota: string }>> = {
  rasguno: { archivo: '01_Pared/SFX_WALL_002_unas_raspando.wav', nombre: 'Uñas en la pared', nota: 'B: tus uñas, cortadas en tres, más las del juego' },
  friccion_muro: { archivo: '01_Pared/SFX_WALL_003_algo_arrastrandose.wav', nombre: 'Algo se arrastra en el muro', nota: 'B: dos pedazos del tuyo, más los del juego' },
  chasquido: { archivo: '02_Criatura/SFX_ENTITY_002_articulaciones.wav', nombre: 'Articulaciones', nota: 'B: cuatro chasquidos tuyos, más los del juego' },
  tela: { archivo: '03_Escondite/SFX_HIDE_001_tela.wav', nombre: 'Tela', nota: 'B: la tuya, en dos versiones' },
  crujido_madera: { archivo: '03_Escondite/SFX_HIDE_002_mesa_crujiendo.wav', nombre: 'Madera que cruje', nota: 'B: el tuyo, más los del juego' },
  timbre_telefono: { archivo: '04_Telefono/SFX_PHONE_001_timbre.wav', nombre: 'Timbre del teléfono', nota: 'B: el ritmo del tuyo con campana de bronce encima, para ubicarlo de oído' },
  auricular: { archivo: '04_Telefono/SFX_PHONE_002_levantar_auricular.wav', nombre: 'Levantar el auricular', nota: 'B: el tuyo, recortado' },
  puerta_lenta: { archivo: '06_Puerta/SFX_DOOR_001_abriendose_lento.wav', nombre: 'Puerta abriéndose lento', nota: 'B: la tuya, más las del juego' },
  tuberia: { archivo: '08_Ambientes/SFX_AMB_001_tuberias.wav', nombre: 'Tuberías', nota: 'B: dos pedazos del tuyo, más los del juego' },
};

/** Lo que quedó fuera, y por qué (se puede oír igual). */
export const SIN_USAR: ReadonlyArray<{ archivo: string; nombre: string; razon: string }> = [
  { archivo: 'sfx/01_Pared/SFX_WALL_001_tres_golpes.wav', nombre: 'Tres golpes', razon: 'casi todo está debajo de 160 Hz: en el parlante de un celular no se oye, y los golpes son una señal del juego' },
  { archivo: 'sfx/02_Criatura/SFX_ENTITY_001_respiracion.wav', nombre: 'Respiración de ella', razon: 'su respiración avisa a qué distancia está; cambiarla es cambiar una señal' },
  { archivo: 'sfx/02_Criatura/SFX_ENTITY_003_grito.wav', nombre: 'Grito', razon: 'el susto ya está ajustado al del juego' },
  { archivo: 'sfx/02_Criatura/SFX_ENTITY_004_pasos_arrastrados.wav', nombre: 'Pasos arrastrados', razon: 'más livianos que los suyos: por los pasos pesados se la reconoce' },
  { archivo: 'sfx/03_Escondite/SFX_HIDE_003_respiracion_contenida.wav', nombre: 'Respiración contenida', razon: 'la del jugador va atada al tiempo exacto de contener el aire' },
  { archivo: 'sfx/05_Cinta/SFX_TAPE_001_casete_deteriorado.wav', nombre: 'Casete deteriorado', razon: 'no cierra en bucle; el soplo del juego sí' },
  { archivo: 'sfx/07_Ascensor/SFX_ELEVATOR_001_antiguo.wav', nombre: 'Ascensor antiguo', razon: 'el del juego sigue la velocidad de la cabina' },
  { archivo: 'sfx/08_Ambientes/SFX_AMB_002_lluvia_sobre_zinc.wav', nombre: 'Lluvia sobre zinc', razon: 'todavía no hay un techo de zinc; guardada para la clínica o una azotea' },
  { archivo: 'sfx/08_Ambientes/SFX_AMB_003_edificio_respirando.wav', nombre: 'El edificio respira', razon: 'está en 49 Hz: un celular no lo reproduce' },
  { archivo: 'sfx/08_Ambientes/SFX_AMB_004_pasos_piso_superior.wav', nombre: 'Pasos arriba', razon: 'sería una pista falsa: los pasos son información' },
  { archivo: 'sfx/08_Ambientes/SFX_AMB_005_electricidad_inestable.wav', nombre: 'Electricidad', razon: 'cada lámpara ya hace su propio zumbido según su estado' },
  ...(
    [
      ['v1/Andres/VO_ANDRES_001_no_le_conteste_a_la_pared', 'Andrés: no le conteste a la pared'],
      ['v1/Andres/VO_ANDRES_002_tres_golpes_no_hagas_ruido', 'Andrés: tres golpes, no hagas ruido'],
      ['v1/Desconocido/VO_LLAMADA_001_no_fue_el_primer_edificio', 'Llamada: no fue el primer edificio'],
      ['v1/Desconocido/VO_LLAMADA_002_no_vuelva_a_su_casa', 'Llamada: no vuelva a su casa'],
      ['v1/Don_Aurelio/VO_AURELIO_001_nadie_tiene_la_llave', 'Don Aurelio: nadie tiene la llave'],
      ['v1/Don_Aurelio/VO_AURELIO_002_nunca_debimos_aceptar', 'Don Aurelio: nunca debimos aceptar'],
      ['v1/El_Inquilino/VO_INQUILINO_001_te_escuche_respirar', 'El Inquilino: te escuché respirar'],
      ['v1/El_Inquilino/VO_INQUILINO_002_no_tienes_que_esconderte', 'El Inquilino: no tienes que esconderte'],
      ['v1/El_Inquilino/VO_INQUILINO_003_yo_tambien_se_quedarme_quieta', 'El Inquilino: yo también sé quedarme quieta'],
      ['v1/Vecina/VO_VECINA_001_mi_esposo_lleva_seis_anos_muerto', 'Vecina: mi esposo lleva seis años muerto'],
      ['v1/Vecina/VO_VECINA_002_no_mire_por_la_mirilla', 'Vecina: no mire por la mirilla'],
      ['v3/Andres/VO_ANDRES_003_quien_me_llama_del_cuarto', 'Andrés: ¿quién me llama del cuarto?'],
      ['v3/Andres/VO_ANDRES_004_la_pared_tiene_un_dedo_mas', 'Andrés: la pared tiene un dedo más'],
      ['v3/Andres/VO_ANDRES_005_alguien_mas_los_abre', 'Andrés: alguien más los abre'],
      ['v3/Doctora_Mantilla/VO_DOCTORA_001_paredes_no_construidas', 'Doctora Mantilla: paredes no construidas'],
      ['v3/Doctora_Mantilla/VO_DOCTORA_002_ninguno_de_los_dos_hablo', 'Doctora Mantilla: ninguno de los dos habló'],
      ['v3/Don_Aurelio/VO_AURELIO_003_aparecen_seis', 'Don Aurelio: aparecen seis'],
      ['v3/Don_Aurelio/VO_AURELIO_004_de_que_apartamento_viene', 'Don Aurelio: ¿de qué apartamento viene?'],
      ['v3/Don_Gustavo/VO_GUSTAVO_001_escuche_mi_propia_muerte', 'Don Gustavo: escuché mi propia muerte'],
      ['v3/Don_Gustavo/VO_GUSTAVO_002_la_grabadora_estaba_apagada', 'Don Gustavo: la grabadora estaba apagada'],
      ['v3/El_Inquilino/VO_IMITACION_002_ya_se_fue', 'Imitación: ya se fue'],
      ['v3/El_Inquilino/VO_IMITACION_003_por_aqui_no_hay_nadie', 'Imitación: por aquí no hay nadie'],
      ['v3/Hernando/VO_HERNANDO_001_no_mencione_al_nino', 'Hernando: no mencione al niño'],
      ['v3/Luz_Dary/VO_LUZDARY_001_con_quien_esta_hablando', 'Luz Dary: ¿con quién está hablando?'],
      ['v3/Luz_Dary/VO_LUZDARY_002_nunca_le_ensene_esos_numeros', 'Luz Dary: nunca le enseñé esos números'],
      ['v3/Rosalba/VO_ROSALBA_003_siguio_hablando', 'Rosalba: siguió hablando'],
      ['v3/Senora_Ines/VO_INES_001_subia_el_volumen', 'Señora Inés: subía el volumen'],
    ] as const
  ).map(([ruta, nombre]) => ({ archivo: `${ruta}.mp3`, nombre, razon: 'historia nueva: todavía no tiene su lugar en el juego' })),
];
