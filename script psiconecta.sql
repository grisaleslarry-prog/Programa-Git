CREATE TABLE diario_emocional (
    id_diario INT AUTO_INCREMENT PRIMARY KEY,
    id_paciente INT,
    emocion VARCHAR(50),
    intensidad INT,
    situacion TEXT,
    pensamiento TEXT,
    conducta TEXT,
    estrategia TEXT,
    necesidad TEXT,
    fecha DATETIME
);
