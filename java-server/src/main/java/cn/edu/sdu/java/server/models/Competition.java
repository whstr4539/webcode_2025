package cn.edu.sdu.java.server.models;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
@Getter
@Setter
@Entity
@Table(	name = "competition",
        uniqueConstraints = {
        })
public class Competition {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer competitionId;

    @ManyToOne
    @JoinColumn(name = "personId")
    private Student student;

    private String competitionName;
    private String awardLevel;
    private Integer competitionTypeId;
    private String academicYear;
}
