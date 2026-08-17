package com.printeando3d.gestion_pedidos.model;


import jakarta.persistence.*;
import lombok.Data;



@Entity
@Table(name = "configuraciones")
@Data
public class Configuracion {
    @Id
    private Long id = 1L; // Forzamos a que siempre sea el ID 1

    private Double costoHoraImpresion;
    private Double costoHoraDiseño;
    private Double porcentajeGanancia; // Ej: 1.5 para un 50%
    private Double costoFilamentoNormal;
    private Double costoFilamentoSilk;
    private Double costoMantenimientoPorHora;

    public Configuracion() {}


    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Double getCostoHoraImpresion() {
        return costoHoraImpresion;
    }

    public void setCostoHoraImpresion(Double costoHoraImpresion) {
        this.costoHoraImpresion = costoHoraImpresion;
    }

    public Double getCostoHoraDiseño() {
        return costoHoraDiseño;
    }

    public void setCostoHoraDiseño(Double costoHoraDiseño) {
        this.costoHoraDiseño = costoHoraDiseño;
    }

    public Double getPorcentajeGanancia() {
        return porcentajeGanancia;
    }

    public void setPorcentajeGanancia(Double porcentajeGanancia) {
        this.porcentajeGanancia = porcentajeGanancia;
    }

    public Double getCostoFilamentoNormal() {
        return costoFilamentoNormal;
    }

    public void setCostoFilamentoNormal(Double costoFilamentoNormal) {
        this.costoFilamentoNormal = costoFilamentoNormal;
    }

    public Double getCostoFilamentoSilk() {
        return costoFilamentoSilk;
    }

    public void setCostoFilamentoSilk(Double costoFilamentoSilk) {
        this.costoFilamentoSilk = costoFilamentoSilk;
    }

    public Double getCostoMantenimientoPorHora() {
        return costoMantenimientoPorHora;
    }

    public void setCostoMantenimientoPorHora(Double costoMantenimientoPorHora) {
        this.costoMantenimientoPorHora = costoMantenimientoPorHora;
    }
}