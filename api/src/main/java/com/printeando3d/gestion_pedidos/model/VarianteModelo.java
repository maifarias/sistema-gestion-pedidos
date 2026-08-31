package com.printeando3d.gestion_pedidos.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Data;



@Entity
@Table(name = "varianteModelo")
@Data
public class VarianteModelo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @JsonProperty("id") // Esto fuerza a que aparezca en el JSON
    private Long id;

    private Double ancho;
    private Double alto;
    private Double profundidad;
    private int gramosNecesarios;
    private Double horasNecesarias;
    private String descripcion;

    @ManyToOne
    @JoinColumn(name = "id_modelo")
    private Modelo modelo;

    // Constructor vacío necesario para JPA
    public VarianteModelo() {}
}
