package cn.edu.sdu.java.server.models;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.Setter;
@Getter
@Setter
@Entity
@Table(name = "volunteer")
public class Volunteer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "volunteer_id")
    private Integer volunteerId;

    @Column(name = "person_id")
    private Integer personId;

    @Column(name = "student_num", length = 20)
    private String studentNum;

    @Column(name = "student_name", length = 50)
    private String studentName;

    @Column(name = "activity_name", length = 200)
    private String activityName;

    @Column(name = "activity_type", length = 50)
    private String activityType;

    @Column(name = "organization", length = 200)
    private String organization;

    @Column(name = "location", length = 200)
    private String location;

    @Column(name = "start_time")
    private LocalDateTime startTime;

    @Column(name = "end_time")
    private LocalDateTime endTime;

    @Column(name = "duration")
    private Double duration;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "status", length = 20)
    private String status;

    @Column(name = "create_time")
    private LocalDateTime createTime;

    @Column(name = "update_time")
    private LocalDateTime updateTime;

    // Constructors
    public Volunteer() {
    }

    public Volunteer(Integer volunteerId, Integer personId, String studentNum, String studentName,
            String activityName, String activityType, String organization, String location,
            LocalDateTime startTime, LocalDateTime endTime, Double duration, String description,
            String status, LocalDateTime createTime, LocalDateTime updateTime) {
        this.volunteerId = volunteerId;
        this.personId = personId;
        this.studentNum = studentNum;
        this.studentName = studentName;
        this.activityName = activityName;
        this.activityType = activityType;
        this.organization = organization;
        this.location = location;
        this.startTime = startTime;
        this.endTime = endTime;
        this.duration = duration;
        this.description = description;
        this.status = status;
        this.createTime = createTime;
        this.updateTime = updateTime;
    }


}
